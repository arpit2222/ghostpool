// SPDX-License-Identifier: MIT
pragma solidity ^0.8.25;

import {FHE, euint64, euint8, InEuint8, ebool} from "@fhenixprotocol/cofhe-contracts/FHE.sol";

/// @title GhostPool — Privacy-First Prediction Markets powered by Fhenix CoFHE
/// @notice Binary YES/NO markets with encrypted bet sides via FHE on Arbitrum Sepolia
/// @dev Constant-time computation hides which side each user bet on.

contract GhostPool {

    struct Market {
        uint256 id;
        string  question;
        string  category;
        uint256 deadline;
        euint64 yesPool;
        euint64 noPool;
        uint256 totalPool;
        bool    resolved;
        bool    outcomeYes;
        bool    poolsRevealed;
        uint256 revealedYes;
        uint256 revealedNo;
        uint256 minBet;
        uint256 maxBet;
        address creator;
    }

    struct UserBet {
        uint256 amount;
        euint8  side;
        bool    exists;
    }

    address public admin;
    uint256 public nextMarketId;

    euint64 private EUINT64_ZERO;
    euint8  private EUINT8_ZERO;

    mapping(uint256 => Market) public markets;
    mapping(uint256 => mapping(address => UserBet)) private userBets;
    mapping(uint256 => mapping(address => bool)) public claimed;

    event MarketCreated(uint256 indexed id, string question, string category, uint256 deadline, uint256 minBet, uint256 maxBet);
    event BetPlaced(uint256 indexed marketId, address indexed user, uint256 amount);
    event MarketResolved(uint256 indexed marketId, bool outcomeYes);
    event PoolsRevealed(uint256 indexed marketId, uint256 yesPool, uint256 noPool);
    event WinningsClaimed(uint256 indexed marketId, address indexed user, uint256 amount);

    error OnlyAdmin();
    error DeadlineInPast();
    error InvalidBetLimits();
    error BettingClosed();
    error AlreadyResolved();
    error AlreadyBet();
    error BetTooSmall();
    error BetTooLarge();
    error NotResolved();
    error AlreadyClaimed();
    error NoBet();
    error PoolsNotRevealed();
    error TransferFailed();
    error ZeroAddress();
    error AlreadyRevealed();

    modifier onlyAdmin() {
        if (msg.sender != admin) revert OnlyAdmin();
        _;
    }

    constructor() {
        admin = msg.sender;
        EUINT64_ZERO = FHE.asEuint64(0);
        EUINT8_ZERO  = FHE.asEuint8(0);

        uint256 t = block.timestamp;
        _createMarket("Will ETH break $5000 by end of Q2 2025?", "CRYPTO", t + 6 hours, 0.0001 ether, 0.1 ether);
        _createMarket("Will Fhenix CoFHE mainnet launch before July 2025?", "PRIVACY", t + 6 hours, 0.0001 ether, 0.1 ether);
        _createMarket("Will Arbitrum TVL exceed $20B this month?", "DEFI", t + 6 hours, 0.0001 ether, 0.1 ether);
    }

    function _createMarket(string memory question, string memory category, uint256 deadline, uint256 minBet, uint256 maxBet) internal returns (uint256 id) {
        id = nextMarketId++;
        Market storage m = markets[id];
        m.id = id;
        m.question = question;
        m.category = category;
        m.deadline = deadline;
        m.yesPool = EUINT64_ZERO;
        m.noPool = EUINT64_ZERO;
        m.minBet = minBet;
        m.maxBet = maxBet;
        m.creator = msg.sender;
        FHE.allowThis(m.yesPool);
        FHE.allowThis(m.noPool);
        emit MarketCreated(id, question, category, deadline, minBet, maxBet);
    }

    function createMarket(string calldata question, string calldata category, uint256 deadline, uint256 minBet, uint256 maxBet) external onlyAdmin returns (uint256) {
        if (deadline <= block.timestamp) revert DeadlineInPast();
        if (minBet == 0 || maxBet < minBet) revert InvalidBetLimits();
        return _createMarket(question, category, deadline, minBet, maxBet);
    }

    /// @notice Place a bet with encrypted side (0=YES, 1=NO). Send ETH as msg.value.
    function placeBet(uint256 marketId, InEuint8 calldata encryptedSide) external payable {
        Market storage m = markets[marketId];
        if (block.timestamp >= m.deadline) revert BettingClosed();
        if (m.resolved) revert AlreadyResolved();
        if (userBets[marketId][msg.sender].exists) revert AlreadyBet();
        if (msg.value < m.minBet) revert BetTooSmall();
        if (msg.value > m.maxBet) revert BetTooLarge();

        euint8 side = FHE.asEuint8(encryptedSide);
        userBets[marketId][msg.sender] = UserBet({amount: msg.value, side: side, exists: true});

        euint64 betAmount = FHE.asEuint64(uint64(msg.value));
        ebool isYes = FHE.eq(side, EUINT8_ZERO);

        // Constant-time: always update both pools
        m.yesPool = FHE.add(m.yesPool, FHE.select(isYes, betAmount, EUINT64_ZERO));
        m.noPool  = FHE.add(m.noPool,  FHE.select(isYes, EUINT64_ZERO, betAmount));

        FHE.allowThis(m.yesPool);
        FHE.allowThis(m.noPool);
        FHE.allowSender(side);

        m.totalPool += msg.value;
        emit BetPlaced(marketId, msg.sender, msg.value);
    }

    /// @notice Admin resolves market and makes pools publicly decryptable.
    function resolveMarket(uint256 marketId, bool outcomeYes) external onlyAdmin {
        Market storage m = markets[marketId];
        if (m.resolved) revert AlreadyResolved();
        m.resolved = true;
        m.outcomeYes = outcomeYes;
        FHE.allowPublic(m.yesPool);
        FHE.allowPublic(m.noPool);
        emit MarketResolved(marketId, outcomeYes);
    }

    /// @notice Publish decrypted pool values on-chain (decrypt-with-proof pattern).
    function revealPools(uint256 marketId, uint64 decYes, bytes calldata yesSig, uint64 decNo, bytes calldata noSig) external {
        Market storage m = markets[marketId];
        if (!m.resolved) revert NotResolved();
        if (m.poolsRevealed) revert AlreadyRevealed();
        FHE.publishDecryptResult(m.yesPool, decYes, yesSig);
        FHE.publishDecryptResult(m.noPool, decNo, noSig);
        m.poolsRevealed = true;
        m.revealedYes = uint256(decYes);
        m.revealedNo  = uint256(decNo);
        emit PoolsRevealed(marketId, m.revealedYes, m.revealedNo);
    }

    /// @notice Winners claim proportional payout after pools are revealed.
    function claim(uint256 marketId) external {
        Market storage m = markets[marketId];
        if (!m.resolved) revert NotResolved();
        if (!m.poolsRevealed) revert PoolsNotRevealed();
        if (claimed[marketId][msg.sender]) revert AlreadyClaimed();
        UserBet storage bet = userBets[marketId][msg.sender];
        if (!bet.exists) revert NoBet();

        claimed[marketId][msg.sender] = true;
        uint256 winningPool = m.outcomeYes ? m.revealedYes : m.revealedNo;
        uint256 totalPool = m.revealedYes + m.revealedNo;
        if (winningPool == 0 || totalPool == 0) revert NoBet();

        uint256 payout = (bet.amount * totalPool) / winningPool;
        (bool ok, ) = msg.sender.call{value: payout}("");
        if (!ok) revert TransferFailed();
        emit WinningsClaimed(marketId, msg.sender, payout);
    }

    // ── VIEW HELPERS ──

    function getMarket(uint256 marketId) external view returns (
        uint256 id, string memory question, string memory category, uint256 deadline,
        uint256 totalPool, bool resolved, bool outcomeYes, bool poolsRevealed,
        uint256 revealedYes, uint256 revealedNo, uint256 minBet, uint256 maxBet, address creator
    ) {
        Market storage m = markets[marketId];
        return (m.id, m.question, m.category, m.deadline, m.totalPool, m.resolved, m.outcomeYes, m.poolsRevealed, m.revealedYes, m.revealedNo, m.minBet, m.maxBet, m.creator);
    }

    function getEncryptedPools(uint256 marketId) external view returns (euint64, euint64) {
        return (markets[marketId].yesPool, markets[marketId].noPool);
    }

    function hasBet(uint256 marketId, address user) external view returns (bool) {
        return userBets[marketId][user].exists;
    }

    function getUserBetAmount(uint256 marketId, address user) external view returns (uint256) {
        return userBets[marketId][user].amount;
    }

    function totalMarkets() external view returns (uint256) { return nextMarketId; }

    function setAdmin(address newAdmin) external onlyAdmin {
        if (newAdmin == address(0)) revert ZeroAddress();
        admin = newAdmin;
    }

    receive() external payable {}
}

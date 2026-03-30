import { task } from "hardhat/config";

task("create-market", "Create a new prediction market")
  .addParam("contract", "Deployed GhostPool contract address")
  .addParam("question", "Market question")
  .addParam("category", "Market category (CRYPTO, DEFI, NFT, PRIVACY)")
  .addParam("hours", "Hours until deadline", "24")
  .addOptionalParam("minbet", "Minimum bet in ETH", "0.0001")
  .addOptionalParam("maxbet", "Maximum bet in ETH", "0.1")
  .setAction(async (args, hre) => {
    const { ethers } = hre;
    const [signer] = await ethers.getSigners();

    const ghostpool = await ethers.getContractAt("GhostPool", args.contract, signer);

    const deadline = Math.floor(Date.now() / 1000) + parseInt(args.hours) * 3600;
    const minBet = ethers.parseEther(args.minbet);
    const maxBet = ethers.parseEther(args.maxbet);

    console.log(`Creating market: "${args.question}"`);
    console.log(`Category: ${args.category}, Deadline: ${args.hours}h, Min: ${args.minbet} ETH, Max: ${args.maxbet} ETH`);

    const tx = await ghostpool.createMarket(args.question, args.category, deadline, minBet, maxBet);
    const receipt = await tx.wait();
    console.log("✅ Market created! Tx:", receipt?.hash);

    const totalMarkets = await ghostpool.totalMarkets();
    console.log(`Total markets: ${totalMarkets}`);
  });

task("resolve-market", "Resolve a market (admin only)")
  .addParam("contract", "Deployed GhostPool contract address")
  .addParam("market", "Market ID to resolve")
  .addParam("outcome", "Outcome: 'yes' or 'no'")
  .setAction(async (args, hre) => {
    const { ethers } = hre;
    const [signer] = await ethers.getSigners();

    const ghostpool = await ethers.getContractAt("GhostPool", args.contract, signer);
    const outcomeYes = args.outcome.toLowerCase() === "yes";

    console.log(`Resolving market #${args.market} with outcome: ${outcomeYes ? "YES" : "NO"}`);
    const tx = await ghostpool.resolveMarket(parseInt(args.market), outcomeYes);
    const receipt = await tx.wait();
    console.log("✅ Market resolved! Tx:", receipt?.hash);
  });

task("get-market", "Get market details")
  .addParam("contract", "Deployed GhostPool contract address")
  .addParam("market", "Market ID")
  .setAction(async (args, hre) => {
    const { ethers } = hre;
    const ghostpool = await ethers.getContractAt("GhostPool", args.contract);

    const m = await ghostpool.getMarket(parseInt(args.market));
    console.log(`Market #${m.id}:`);
    console.log(`  Question: ${m.question}`);
    console.log(`  Category: ${m.category}`);
    console.log(`  Deadline: ${new Date(Number(m.deadline) * 1000).toISOString()}`);
    console.log(`  Total Pool: ${ethers.formatEther(m.totalPool)} ETH`);
    console.log(`  Resolved: ${m.resolved}`);
    if (m.resolved) {
      console.log(`  Outcome: ${m.outcomeYes ? "YES" : "NO"}`);
    }
    if (m.poolsRevealed) {
      console.log(`  YES Pool: ${ethers.formatEther(m.revealedYes)} ETH`);
      console.log(`  NO Pool:  ${ethers.formatEther(m.revealedNo)} ETH`);
    } else {
      console.log(`  Pools: 🔒 Encrypted (hidden until resolution)`);
    }
  });

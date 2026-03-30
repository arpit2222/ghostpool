import { task } from "hardhat/config";

task("deploy-ghostpool", "Deploy GhostPool contract to the network")
  .setAction(async (_, hre) => {
    const { ethers } = hre;

    console.log("Deploying GhostPool to", hre.network.name, "...");

    const [deployer] = await ethers.getSigners();
    console.log("Deployer:", deployer.address);

    const balance = await ethers.provider.getBalance(deployer.address);
    console.log("Balance:", ethers.formatEther(balance), "ETH");

    const GhostPool = await ethers.getContractFactory("GhostPool");
    const ghostpool = await GhostPool.deploy();
    await ghostpool.waitForDeployment();

    const address = await ghostpool.getAddress();
    console.log("✅ GhostPool deployed to:", address);
    console.log("");
    console.log("Set this in your frontend .env.local:");
    console.log(`NEXT_PUBLIC_GHOSTPOOL_ADDRESS=${address}`);

    // Verify initial state
    const totalMarkets = await ghostpool.totalMarkets();
    console.log(`\nSeeded ${totalMarkets} demo markets.`);

    return address;
  });

import * as anchor from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";
import { PublicKey } from "@solana/web3.js";
import * as fs from "fs";
import * as path from "path";

/**
 * Test script for verifying mainnet deployment
 * This script performs read-only checks without spending any SOL
 */

async function main() {
  console.log("==========================================");
  console.log("SVM Swap Mainnet Verification");
  console.log("==========================================\n");

  // Read program ID from file
  const programIdFile = path.join(__dirname, "..", ".program-id-mainnet");
  
  if (!fs.existsSync(programIdFile)) {
    console.error("❌ Program ID file not found!");
    console.error("Please deploy to mainnet first: yarn deploy:mainnet");
    process.exit(1);
  }

  const programId = new PublicKey(fs.readFileSync(programIdFile, "utf-8").trim());
  
  // Configure connection for mainnet
  const connection = new anchor.web3.Connection(
    "https://api.mainnet-beta.solana.com",
    "confirmed"
  );
  
  const provider = anchor.AnchorProvider.env();
  provider.connection = connection;
  anchor.setProvider(provider);

  console.log("🔍 Checking Program Deployment...");
  console.log("Program ID:", programId.toBase58());
  console.log("Network: MAINNET-BETA");
  console.log("");

  try {
    // Check if program exists
    const programInfo = await connection.getAccountInfo(programId);
    
    if (!programInfo) {
      console.error("❌ Program not found on mainnet!");
      console.error(`Check: https://explorer.solana.com/address/${programId.toBase58()}`);
      process.exit(1);
    }

    console.log("✅ Program exists on mainnet");
    console.log("   Executable:", programInfo.executable);
    console.log("   Owner:", programInfo.owner.toBase58());
    console.log("   Data size:", programInfo.data.length, "bytes");
    console.log("");

    // Try to load the IDL
    console.log("🔍 Checking Program IDL...");
    const idl = await Program.fetchIdl(programId, provider);
    
    if (!idl) {
      console.log("⚠️  IDL not found (this is okay, but upload recommended)");
      console.log("   You can upload IDL with: anchor idl init");
    } else {
      console.log("✅ IDL found and loaded");
      console.log("");

      const program = new Program(idl, programId, provider);

      // Check program state
      console.log("🔍 Checking Program State...");
      const [swapStatePda] = PublicKey.findProgramAddressSync(
        [Buffer.from("swap_state")],
        program.programId
      );

      console.log("Swap State PDA:", swapStatePda.toBase58());

      const stateAccount = await program.account.swapState.fetchNullable(swapStatePda);

      if (!stateAccount) {
        console.log("⚠️  Program not initialized yet");
        console.log("   Run: yarn initialize:mainnet");
      } else {
        console.log("✅ Program initialized");
        console.log("");
        console.log("Program State:");
        console.log("   Authority:", stateAccount.authority.toBase58());
        console.log("   Total swaps:", stateAccount.totalSwaps.toString());
        console.log("   Paused:", stateAccount.paused);
        console.log("   Fee (bps):", stateAccount.feeBasisPoints);
        console.log("");

        // Check if authority is the current wallet
        if (stateAccount.authority.equals(provider.wallet.publicKey)) {
          console.log("✅ You are the program authority");
        } else {
          console.log("ℹ️  Program authority:", stateAccount.authority.toBase58());
        }
      }
    }

    console.log("");
    console.log("==========================================");
    console.log("Verification Results");
    console.log("==========================================");
    console.log("");
    console.log("Program deployed: ✅");
    console.log("Program initialized:", stateAccount ? "✅" : "⚠️  Pending");
    console.log("");
    console.log("🔗 Explorer Links:");
    console.log(`   Program: https://explorer.solana.com/address/${programId.toBase58()}`);
    if (stateAccount) {
      console.log(`   State: https://explorer.solana.com/address/${swapStatePda.toBase58()}`);
    }
    console.log("");

    if (!stateAccount) {
      console.log("Next step: yarn initialize:mainnet");
    } else {
      console.log("✅ Program ready to use!");
      console.log("");
      console.log("⚠️  Remember to:");
      console.log("   1. Update frontend config: yarn update-frontend-config");
      console.log("   2. Test with SMALL amounts first");
      console.log("   3. Monitor all transactions");
    }

  } catch (error: any) {
    console.error("❌ Verification failed!");
    console.error("");
    console.error("Error:", error.message);
    throw error;
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });


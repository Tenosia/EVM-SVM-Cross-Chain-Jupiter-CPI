import * as anchor from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";
import { PublicKey, SystemProgram } from "@solana/web3.js";
import * as fs from "fs";
import * as path from "path";

async function main() {
  console.log("==========================================");
  console.log("Initialize SVM Swap Program on MAINNET");
  console.log("==========================================\n");

  // Read program ID from file
  const programIdFile = path.join(__dirname, "..", ".program-id-mainnet");
  let programId: PublicKey;

  if (fs.existsSync(programIdFile)) {
    const programIdStr = fs.readFileSync(programIdFile, "utf-8").trim();
    programId = new PublicKey(programIdStr);
    console.log("✅ Loaded program ID from .program-id-mainnet");
  } else {
    console.error("❌ Program ID file not found!");
    console.error("Please deploy the program first or create .program-id-mainnet");
    process.exit(1);
  }

  // Configure the client for mainnet
  const connection = new anchor.web3.Connection(
    "https://api.mainnet-beta.solana.com",
    "confirmed"
  );
  
  const provider = anchor.AnchorProvider.env();
  provider.connection = connection;
  anchor.setProvider(provider);

  console.log("Program ID:", programId.toBase58());
  console.log("Wallet:", provider.wallet.publicKey.toBase58());
  console.log("RPC:", provider.connection.rpcEndpoint);
  console.log("Cluster: MAINNET-BETA");
  console.log("");

  // Confirm before proceeding
  console.log("⚠️  WARNING: This will initialize the program on MAINNET!");
  console.log("⚠️  This operation costs real SOL (~0.01 SOL)");
  console.log("");

  // Load the IDL
  const idl = await Program.fetchIdl(programId, provider);
  
  if (!idl) {
    console.error("❌ Could not fetch IDL. Make sure the program is deployed.");
    console.error(`Check: https://explorer.solana.com/address/${programId.toBase58()}`);
    process.exit(1);
  }

  const program = new Program(idl, programId, provider);

  // Derive swap state PDA
  const [swapStatePda] = PublicKey.findProgramAddressSync(
    [Buffer.from("swap_state")],
    program.programId
  );

  console.log("Swap State PDA:", swapStatePda.toBase58());
  console.log("");

  try {
    // Check if already initialized
    const account = await program.account.swapState.fetchNullable(swapStatePda);

    if (account) {
      console.log("✅ Program already initialized!");
      console.log("");
      console.log("Current State:");
      console.log("- Authority:", account.authority.toBase58());
      console.log("- Total swaps:", account.totalSwaps.toString());
      console.log("- Paused:", account.paused);
      console.log("- Fee (bps):", account.feeBasisPoints);
      console.log("");
      console.log("View on explorer:");
      console.log(`https://explorer.solana.com/address/${swapStatePda.toBase58()}`);
      return;
    }

    console.log("Initializing program on MAINNET...");
    console.log("This may take a few seconds...\n");

    // Initialize
    const tx = await program.methods
      .initialize()
      .accounts({
        swapState: swapStatePda,
        authority: provider.wallet.publicKey,
        systemProgram: SystemProgram.programId,
      })
      .rpc();

    console.log("✅ Initialization successful!");
    console.log("");
    console.log("Transaction signature:", tx);
    console.log("");
    console.log("View on explorer:");
    console.log(`https://explorer.solana.com/tx/${tx}`);
    console.log("");

    // Wait for confirmation
    await provider.connection.confirmTransaction(tx, "confirmed");

    // Fetch and display state
    const state = await program.account.swapState.fetch(swapStatePda);
    console.log("Program State:");
    console.log("- Authority:", state.authority.toBase58());
    console.log("- Total swaps:", state.totalSwaps.toString());
    console.log("- Paused:", state.paused);
    console.log("- Fee (bps):", state.feeBasisPoints);
    console.log("");
    console.log("==========================================");
    console.log("🎉 Program is ready to use on MAINNET!");
    console.log("==========================================");
    console.log("");
    console.log("Next steps:");
    console.log("1. Update frontend configuration");
    console.log("2. Test with small amounts first");
    console.log("3. Monitor transactions");

  } catch (error: any) {
    console.error("❌ Initialization failed!");
    console.error("");
    if (error.message) {
      console.error("Error:", error.message);
    }
    if (error.logs) {
      console.error("\nProgram logs:");
      error.logs.forEach((log: string) => console.error(log));
    }
    throw error;
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });


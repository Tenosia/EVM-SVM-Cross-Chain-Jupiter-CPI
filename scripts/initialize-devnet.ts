import * as anchor from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";
import { SvmSwap } from "../target/types/svm_swap";
import { PublicKey, SystemProgram } from "@solana/web3.js";

async function main() {
  // Configure the client
  anchor.setProvider(anchor.AnchorProvider.env());
  const program = anchor.workspace.SvmSwap as Program<SvmSwap>;
  
  console.log("==========================================");
  console.log("SVM Swap - Devnet Initialization");
  console.log("==========================================\n");
  
  console.log("Program ID:", program.programId.toBase58());
  console.log("Provider:", program.provider.publicKey.toBase58());
  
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
      console.log("- Fee (basis points):", account.feeBasisPoints);
      console.log("");
      console.log("View on explorer:");
      console.log(`https://explorer.solana.com/address/${swapStatePda.toBase58()}?cluster=devnet`);
      return;
    }
    
    console.log("Initializing program...");
    console.log("This may take a few seconds...\n");
    
    // Initialize
    const tx = await program.methods
      .initialize()
      .accounts({
        swapState: swapStatePda,
        authority: program.provider.publicKey,
        systemProgram: SystemProgram.programId,
      })
      .rpc();
    
    console.log("✅ Initialization successful!");
    console.log("");
    console.log("Transaction signature:", tx);
    console.log("");
    console.log("View on explorer:");
    console.log(`https://explorer.solana.com/tx/${tx}?cluster=devnet`);
    console.log("");
    
    // Fetch and display state
    const state = await program.account.swapState.fetch(swapStatePda);
    console.log("Program State:");
    console.log("- Authority:", state.authority.toBase58());
    console.log("- Total swaps:", state.totalSwaps.toString());
    console.log("- Paused:", state.paused);
    console.log("- Fee (basis points):", state.feeBasisPoints);
    console.log("");
    console.log("==========================================");
    console.log("Program is ready to use!");
    console.log("==========================================");
    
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


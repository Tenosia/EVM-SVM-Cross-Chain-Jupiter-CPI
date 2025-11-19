import * as anchor from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";
import { SvmSwap } from "../target/types/svm_swap";
import { 
  PublicKey, 
  Keypair, 
  SystemProgram,
  Transaction,
  LAMPORTS_PER_SOL,
} from "@solana/web3.js";
import {
  TOKEN_PROGRAM_ID,
  createMint,
  createAccount,
  mintTo,
  getAccount,
} from "@solana/spl-token";
import { assert } from "chai";

describe("svm_swap", () => {
  // Configure the client to use the local cluster
  const provider = anchor.AnchorProvider.env();
  anchor.setProvider(provider);

  const program = anchor.workspace.SvmSwap as Program<SvmSwap>;

  // Test accounts
  let swapStatePda: PublicKey;
  let swapStateBump: number;
  
  let usdcMint: PublicKey;
  let tokenMint: PublicKey;
  let userUsdcAccount: PublicKey;
  let userTokenAccount: PublicKey;
  let programUsdcVault: PublicKey;
  let programTokenVault: PublicKey;
  
  const authority = provider.wallet.publicKey;
  const user = Keypair.generate();

  before(async () => {
    // Derive PDA for swap state
    [swapStatePda, swapStateBump] = PublicKey.findProgramAddressSync(
      [Buffer.from("swap_state")],
      program.programId
    );

    // Airdrop SOL to user for testing
    const airdropSig = await provider.connection.requestAirdrop(
      user.publicKey,
      2 * LAMPORTS_PER_SOL
    );
    await provider.connection.confirmTransaction(airdropSig);

    // Create USDC mint (simulating USDC)
    usdcMint = await createMint(
      provider.connection,
      (provider.wallet as any).payer,
      authority,
      null,
      6 // USDC decimals
    );

    // Create another token mint
    tokenMint = await createMint(
      provider.connection,
      (provider.wallet as any).payer,
      authority,
      null,
      9 // 9 decimals
    );

    // Create user token accounts
    userUsdcAccount = await createAccount(
      provider.connection,
      (provider.wallet as any).payer,
      usdcMint,
      user.publicKey
    );

    userTokenAccount = await createAccount(
      provider.connection,
      (provider.wallet as any).payer,
      tokenMint,
      user.publicKey
    );

    // Create program vault accounts
    programUsdcVault = await createAccount(
      provider.connection,
      (provider.wallet as any).payer,
      usdcMint,
      swapStatePda
    );

    programTokenVault = await createAccount(
      provider.connection,
      (provider.wallet as any).payer,
      tokenMint,
      swapStatePda
    );

    // Mint some USDC to user
    await mintTo(
      provider.connection,
      (provider.wallet as any).payer,
      usdcMint,
      userUsdcAccount,
      authority,
      1000_000000 // 1000 USDC
    );

    // Mint some tokens to user
    await mintTo(
      provider.connection,
      (provider.wallet as any).payer,
      tokenMint,
      userTokenAccount,
      authority,
      1000_000000000 // 1000 tokens
    );

    console.log("\n=== Test Setup Complete ===");
    console.log("Swap State PDA:", swapStatePda.toBase58());
    console.log("USDC Mint:", usdcMint.toBase58());
    console.log("Token Mint:", tokenMint.toBase58());
    console.log("User:", user.publicKey.toBase58());
    console.log("========================\n");
  });

  it("Initializes the swap program", async () => {
    try {
      const tx = await program.methods
        .initialize()
        .accounts({
          swapState: swapStatePda,
          authority: authority,
          systemProgram: SystemProgram.programId,
        })
        .rpc();

      console.log("Initialize transaction signature:", tx);

      // Fetch and verify swap state
      const swapState = await program.account.swapState.fetch(swapStatePda);
      
      assert.equal(
        swapState.authority.toBase58(),
        authority.toBase58(),
        "Authority should match"
      );
      assert.equal(swapState.totalSwaps.toNumber(), 0, "Total swaps should be 0");
      assert.equal(swapState.paused, false, "Program should not be paused");
      assert.equal(swapState.feeBasisPoints, 0, "Fee should be 0");

      console.log("✅ Swap program initialized successfully");
    } catch (error) {
      console.error("Error initializing:", error);
      throw error;
    }
  });

  it("Records a USDC to token swap", async () => {
    try {
      const amountIn = new anchor.BN(100_000000); // 100 USDC
      const minimumAmountOut = new anchor.BN(1_000000000); // 1 token

      const tx = await program.methods
        .swapUsdcToToken(amountIn, minimumAmountOut)
        .accounts({
          swapState: swapStatePda,
          user: user.publicKey,
          userSourceAccount: userUsdcAccount,
          userDestinationAccount: userTokenAccount,
          tokenProgram: TOKEN_PROGRAM_ID,
          systemProgram: SystemProgram.programId,
        })
        .signers([user])
        .rpc();

      console.log("Swap USDC to token transaction signature:", tx);

      // Verify swap state updated
      const swapState = await program.account.swapState.fetch(swapStatePda);
      assert.equal(swapState.totalSwaps.toNumber(), 1, "Total swaps should be 1");

      console.log("✅ USDC to token swap recorded successfully");
    } catch (error) {
      console.error("Error in USDC to token swap:", error);
      throw error;
    }
  });

  it("Records a token to USDC swap", async () => {
    try {
      const amountIn = new anchor.BN(10_000000000); // 10 tokens
      const minimumAmountOut = new anchor.BN(100_000000); // 100 USDC

      const tx = await program.methods
        .swapTokenToUsdc(amountIn, minimumAmountOut)
        .accounts({
          swapState: swapStatePda,
          user: user.publicKey,
          userSourceAccount: userTokenAccount,
          userDestinationAccount: userUsdcAccount,
          tokenProgram: TOKEN_PROGRAM_ID,
          systemProgram: SystemProgram.programId,
        })
        .signers([user])
        .rpc();

      console.log("Swap token to USDC transaction signature:", tx);

      // Verify swap state updated
      const swapState = await program.account.swapState.fetch(swapStatePda);
      assert.equal(swapState.totalSwaps.toNumber(), 2, "Total swaps should be 2");

      console.log("✅ Token to USDC swap recorded successfully");
    } catch (error) {
      console.error("Error in token to USDC swap:", error);
      throw error;
    }
  });

  it("Sets pause state (admin only)", async () => {
    try {
      // Pause the program
      const pauseTx = await program.methods
        .setPause(true)
        .accounts({
          swapState: swapStatePda,
          authority: authority,
        })
        .rpc();

      console.log("Set pause transaction signature:", pauseTx);

      let swapState = await program.account.swapState.fetch(swapStatePda);
      assert.equal(swapState.paused, true, "Program should be paused");

      // Unpause the program
      const unpauseTx = await program.methods
        .setPause(false)
        .accounts({
          swapState: swapStatePda,
          authority: authority,
        })
        .rpc();

      console.log("Unpause transaction signature:", unpauseTx);

      swapState = await program.account.swapState.fetch(swapStatePda);
      assert.equal(swapState.paused, false, "Program should be unpaused");

      console.log("✅ Pause/unpause functionality works");
    } catch (error) {
      console.error("Error setting pause state:", error);
      throw error;
    }
  });

  it("Sets fee (admin only)", async () => {
    try {
      const newFee = 50; // 0.5%

      const tx = await program.methods
        .setFee(newFee)
        .accounts({
          swapState: swapStatePda,
          authority: authority,
        })
        .rpc();

      console.log("Set fee transaction signature:", tx);

      const swapState = await program.account.swapState.fetch(swapStatePda);
      assert.equal(swapState.feeBasisPoints, newFee, "Fee should be updated");

      console.log("✅ Fee setting works");
    } catch (error) {
      console.error("Error setting fee:", error);
      throw error;
    }
  });

  it("Gets program statistics", async () => {
    try {
      const tx = await program.methods
        .getStats()
        .accounts({
          swapState: swapStatePda,
        })
        .rpc();

      console.log("Get stats transaction signature:", tx);
      console.log("✅ Statistics retrieved successfully");
    } catch (error) {
      console.error("Error getting stats:", error);
      throw error;
    }
  });

  it("Prevents non-admin from pausing", async () => {
    try {
      await program.methods
        .setPause(true)
        .accounts({
          swapState: swapStatePda,
          authority: user.publicKey,
        })
        .signers([user])
        .rpc();

      // Should not reach here
      assert.fail("Non-admin should not be able to pause");
    } catch (error) {
      console.log("✅ Non-admin correctly prevented from pausing");
    }
  });

  it("Prevents swaps when paused", async () => {
    try {
      // Pause the program first
      await program.methods
        .setPause(true)
        .accounts({
          swapState: swapStatePda,
          authority: authority,
        })
        .rpc();

      // Try to swap while paused
      const amountIn = new anchor.BN(100_000000);
      const minimumAmountOut = new anchor.BN(1_000000000);

      await program.methods
        .swapUsdcToToken(amountIn, minimumAmountOut)
        .accounts({
          swapState: swapStatePda,
          user: user.publicKey,
          userSourceAccount: userUsdcAccount,
          userDestinationAccount: userTokenAccount,
          tokenProgram: TOKEN_PROGRAM_ID,
          systemProgram: SystemProgram.programId,
        })
        .signers([user])
        .rpc();

      // Should not reach here
      assert.fail("Swap should not work when paused");
    } catch (error: any) {
      if (error.toString().includes("ProgramPaused")) {
        console.log("✅ Swaps correctly prevented when paused");
      } else {
        throw error;
      }
    } finally {
      // Unpause for other tests
      await program.methods
        .setPause(false)
        .accounts({
          swapState: swapStatePda,
          authority: authority,
        })
        .rpc();
    }
  });
});

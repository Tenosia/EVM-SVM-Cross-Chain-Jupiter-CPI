import * as fs from "fs";
import * as path from "path";

/**
 * Script to automatically update frontend configuration with mainnet program ID
 */

async function main() {
  console.log("==========================================");
  console.log("Update Frontend Configuration");
  console.log("==========================================\n");

  // Read program ID from file
  const programIdFile = path.join(__dirname, "..", ".program-id-mainnet");
  
  if (!fs.existsSync(programIdFile)) {
    console.error("❌ Program ID file not found!");
    console.error("Please deploy to mainnet first: yarn deploy:mainnet");
    process.exit(1);
  }

  const programId = fs.readFileSync(programIdFile, "utf-8").trim();
  console.log("Program ID:", programId);
  console.log("");

  // Update frontend config.ts
  const configPath = path.join(__dirname, "..", "frontend", "src", "config.ts");
  
  if (!fs.existsSync(configPath)) {
    console.error("❌ Frontend config file not found!");
    process.exit(1);
  }

  const configContent = `// Deployed program configuration
export const PROGRAM_ID = '${programId}';
export const NETWORK = 'mainnet-beta';
export const RPC_ENDPOINT = 'https://api.mainnet-beta.solana.com';

// USDC mint on mainnet
export const USDC_MINT = 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v';

// Explorer links
export const getExplorerUrl = (signature: string) => 
  \`https://explorer.solana.com/tx/\${signature}\`;

export const getProgramExplorerUrl = () =>
  \`https://explorer.solana.com/address/\${PROGRAM_ID}\`;

export const getWalletExplorerUrl = (address: string) =>
  \`https://explorer.solana.com/address/\${address}\`;
`;

  fs.writeFileSync(configPath, configContent);
  console.log("✅ Updated frontend/src/config.ts");

  // Update App.tsx
  const appPath = path.join(__dirname, "..", "frontend", "src", "App.tsx");
  
  if (fs.existsSync(appPath)) {
    let appContent = fs.readFileSync(appPath, "utf-8");
    
    // Replace network setting
    appContent = appContent.replace(
      /const network = ['"].*?['"];/,
      "const network = 'mainnet-beta';"
    );
    
    fs.writeFileSync(appPath, appContent);
    console.log("✅ Updated frontend/src/App.tsx");
  }

  console.log("");
  console.log("==========================================");
  console.log("Frontend Configuration Updated!");
  console.log("==========================================");
  console.log("");
  console.log("Summary:");
  console.log("- Program ID: " + programId);
  console.log("- Network: mainnet-beta");
  console.log("- USDC Mint: EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v");
  console.log("");
  console.log("Next steps:");
  console.log("1. Start frontend: cd frontend && yarn start");
  console.log("2. Test with SMALL amounts first!");
  console.log("3. Monitor transactions on Solana Explorer");
  console.log("");
  console.log("⚠️  IMPORTANT: You're now on MAINNET - use real money carefully!");
  console.log("");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });


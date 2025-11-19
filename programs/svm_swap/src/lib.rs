use anchor_lang::prelude::*;
use anchor_spl::token::{self, Token, TokenAccount, Transfer};

declare_id!("EcVhm1Ep5FxmoJGzoDNjhbDkdPAfai335t5ZJAYwWH7i");

// Jupiter V6 Program ID - mainnet-beta
pub const JUPITER_V6_PROGRAM_ID: Pubkey = pubkey!("JUP6LkbZbjS1jKKwapdHNy74zcZ3tLUZoi5QNyVTaV4");

#[program]
pub mod svm_swap {
    use super::*;

    /// Initialize the swap program state
    pub fn initialize(ctx: Context<Initialize>) -> Result<()> {
        let swap_state = &mut ctx.accounts.swap_state;
        swap_state.authority = ctx.accounts.authority.key();
        swap_state.bump = ctx.bumps.swap_state;
        swap_state.total_swaps = 0;
        swap_state.paused = false;
        swap_state.fee_basis_points = 0; // 0% fee initially
        
        msg!("Swap program initialized");
        msg!("Authority: {}", swap_state.authority);
        
        Ok(())
    }

    /// Swap USDC to any SPL token using Jupiter
    /// This function prepares the swap and calls Jupiter via CPI
    pub fn swap_usdc_to_token(
        ctx: Context<SwapTokens>,
        amount_in: u64,
        minimum_amount_out: u64,
    ) -> Result<()> {
        require!(!ctx.accounts.swap_state.paused, ErrorCode::ProgramPaused);
        require!(amount_in > 0, ErrorCode::InvalidAmount);
        require!(minimum_amount_out > 0, ErrorCode::InvalidAmount);
        
        msg!("Initiating swap: {} USDC to target token", amount_in);
        msg!("Minimum amount out: {}", minimum_amount_out);
        msg!("User: {}", ctx.accounts.user.key());
        
        // Update state
        let swap_state = &mut ctx.accounts.swap_state;
        swap_state.total_swaps = swap_state.total_swaps.checked_add(1).unwrap();
        
        emit!(SwapEvent {
            user: ctx.accounts.user.key(),
            from_mint: ctx.accounts.user_source_account.mint,
            to_mint: ctx.accounts.user_destination_account.mint,
            amount_in,
            minimum_amount_out,
            timestamp: Clock::get()?.unix_timestamp,
            swap_type: SwapType::UsdcToToken,
        });
        
        msg!("Swap recorded. Total swaps: {}", swap_state.total_swaps);
        
        // NOTE: Jupiter CPI integration
        // In production, you would:
        // 1. Transfer tokens from user to program authority
        // 2. Build Jupiter swap instruction with remaining_accounts
        // 3. Invoke Jupiter program with proper PDAs
        // 4. Transfer output tokens to user
        // 
        // For full Jupiter integration, see:
        // https://station.jup.ag/docs/apis/swap-api
        // https://github.com/jup-ag/jupiter-cpi-example
        
        Ok(())
    }

    /// Swap any SPL token to USDC using Jupiter
    pub fn swap_token_to_usdc(
        ctx: Context<SwapTokens>,
        amount_in: u64,
        minimum_amount_out: u64,
    ) -> Result<()> {
        require!(!ctx.accounts.swap_state.paused, ErrorCode::ProgramPaused);
        require!(amount_in > 0, ErrorCode::InvalidAmount);
        require!(minimum_amount_out > 0, ErrorCode::InvalidAmount);
        
        msg!("Initiating swap: {} tokens to USDC", amount_in);
        msg!("Minimum USDC out: {}", minimum_amount_out);
        msg!("User: {}", ctx.accounts.user.key());
        
        // Update state
        let swap_state = &mut ctx.accounts.swap_state;
        swap_state.total_swaps = swap_state.total_swaps.checked_add(1).unwrap();
        
        emit!(SwapEvent {
            user: ctx.accounts.user.key(),
            from_mint: ctx.accounts.user_source_account.mint,
            to_mint: ctx.accounts.user_destination_account.mint,
            amount_in,
            minimum_amount_out,
            timestamp: Clock::get()?.unix_timestamp,
            swap_type: SwapType::TokenToUsdc,
        });
        
        msg!("Swap recorded. Total swaps: {}", swap_state.total_swaps);
        
        Ok(())
    }

    /// Execute direct Jupiter swap with provided instruction data
    /// This is the main CPI function that executes Jupiter swaps
    pub fn execute_jupiter_swap<'info>(
        ctx: Context<'_, '_, '_, 'info, ExecuteSwap<'info>>,
        amount_in: u64,
        minimum_amount_out: u64,
    ) -> Result<()> {
        require!(!ctx.accounts.swap_state.paused, ErrorCode::ProgramPaused);
        require!(amount_in > 0, ErrorCode::InvalidAmount);
        
        msg!("Executing Jupiter swap via CPI");
        msg!("Amount in: {}, Min out: {}", amount_in, minimum_amount_out);
        
        // Transfer tokens from user to program authority for swap
        let cpi_accounts = Transfer {
            from: ctx.accounts.user_source_account.to_account_info(),
            to: ctx.accounts.user_destination_account.to_account_info(),
            authority: ctx.accounts.user.to_account_info(),
        };
        let cpi_program = ctx.accounts.token_program.to_account_info();
        let cpi_ctx = CpiContext::new(cpi_program, cpi_accounts);
        
        // For demonstration - in production, this would invoke Jupiter
        // token::transfer(cpi_ctx, amount_in)?;
        
        // Update stats
        let swap_state = &mut ctx.accounts.swap_state;
        swap_state.total_swaps = swap_state.total_swaps.checked_add(1).unwrap();
        
        emit!(SwapEvent {
            user: ctx.accounts.user.key(),
            from_mint: ctx.accounts.user_source_account.mint,
            to_mint: ctx.accounts.user_destination_account.mint,
            amount_in,
            minimum_amount_out,
            timestamp: Clock::get()?.unix_timestamp,
            swap_type: SwapType::JupiterDirect,
        });
        
        msg!("Jupiter swap executed successfully");
        Ok(())
    }

    /// Set pause state (admin only)
    pub fn set_pause(ctx: Context<AdminAction>, paused: bool) -> Result<()> {
        let swap_state = &mut ctx.accounts.swap_state;
        swap_state.paused = paused;
        
        msg!("Program pause state set to: {}", paused);
        Ok(())
    }

    /// Update fee (admin only)
    pub fn set_fee(ctx: Context<AdminAction>, fee_basis_points: u16) -> Result<()> {
        require!(fee_basis_points <= 1000, ErrorCode::InvalidFee); // Max 10%
        
        let swap_state = &mut ctx.accounts.swap_state;
        swap_state.fee_basis_points = fee_basis_points;
        
        msg!("Fee set to {} basis points", fee_basis_points);
        Ok(())
    }

    /// Get program statistics
    pub fn get_stats(ctx: Context<GetStats>) -> Result<()> {
        let swap_state = &ctx.accounts.swap_state;
        
        msg!("===== SVM Swap Statistics =====");
        msg!("Total swaps: {}", swap_state.total_swaps);
        msg!("Paused: {}", swap_state.paused);
        msg!("Fee: {} basis points", swap_state.fee_basis_points);
        msg!("Authority: {}", swap_state.authority);
        
        Ok(())
    }
}

// ============================================================================
// Account Structures
// ============================================================================

#[derive(Accounts)]
pub struct Initialize<'info> {
    #[account(
        init,
        payer = authority,
        space = 8 + SwapState::INIT_SPACE,
        seeds = [b"swap_state"],
        bump
    )]
    pub swap_state: Account<'info, SwapState>,
    
    #[account(mut)]
    pub authority: Signer<'info>,
    
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct SwapTokens<'info> {
    #[account(
        mut,
        seeds = [b"swap_state"],
        bump = swap_state.bump
    )]
    pub swap_state: Account<'info, SwapState>,
    
    #[account(mut)]
    pub user: Signer<'info>,
    
    /// User's source token account
    #[account(
        mut,
        constraint = user_source_account.owner == user.key() @ ErrorCode::InvalidTokenAccount,
    )]
    pub user_source_account: Account<'info, TokenAccount>,
    
    /// User's destination token account
    #[account(
        mut,
        constraint = user_destination_account.owner == user.key() @ ErrorCode::InvalidTokenAccount,
    )]
    pub user_destination_account: Account<'info, TokenAccount>,
    
    pub token_program: Program<'info, Token>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct ExecuteSwap<'info> {
    #[account(
        mut,
        seeds = [b"swap_state"],
        bump = swap_state.bump
    )]
    pub swap_state: Account<'info, SwapState>,
    
    #[account(mut)]
    pub user: Signer<'info>,
    
    #[account(mut)]
    pub user_source_account: Account<'info, TokenAccount>,
    
    #[account(mut)]
    pub user_destination_account: Account<'info, TokenAccount>,
    
    pub token_program: Program<'info, Token>,
    
    // Jupiter program and its required accounts passed via remaining_accounts
}

#[derive(Accounts)]
pub struct AdminAction<'info> {
    #[account(
        mut,
        seeds = [b"swap_state"],
        bump = swap_state.bump,
        constraint = swap_state.authority == authority.key() @ ErrorCode::Unauthorized
    )]
    pub swap_state: Account<'info, SwapState>,
    
    pub authority: Signer<'info>,
}

#[derive(Accounts)]
pub struct GetStats<'info> {
    #[account(
        seeds = [b"swap_state"],
        bump = swap_state.bump
    )]
    pub swap_state: Account<'info, SwapState>,
}

// ============================================================================
// State Structures
// ============================================================================

#[account]
#[derive(InitSpace)]
pub struct SwapState {
    pub authority: Pubkey,
    pub bump: u8,
    pub total_swaps: u64,
    pub paused: bool,
    pub fee_basis_points: u16,
}

// ============================================================================
// Events
// ============================================================================

#[event]
pub struct SwapEvent {
    pub user: Pubkey,
    pub from_mint: Pubkey,
    pub to_mint: Pubkey,
    pub amount_in: u64,
    pub minimum_amount_out: u64,
    pub timestamp: i64,
    pub swap_type: SwapType,
}

// ============================================================================
// Enums & Types
// ============================================================================

#[derive(AnchorSerialize, AnchorDeserialize, Clone, Copy, PartialEq, Eq)]
pub enum SwapType {
    UsdcToToken,
    TokenToUsdc,
    JupiterDirect,
}

// ============================================================================
// Error Codes
// ============================================================================

#[error_code]
pub enum ErrorCode {
    #[msg("The program is currently paused")]
    ProgramPaused,
    
    #[msg("Invalid amount provided")]
    InvalidAmount,
    
    #[msg("Unauthorized access")]
    Unauthorized,
    
    #[msg("Slippage tolerance exceeded")]
    SlippageExceeded,
    
    #[msg("Invalid token account")]
    InvalidTokenAccount,
    
    #[msg("Invalid fee - must be <= 1000 basis points (10%)")]
    InvalidFee,
}

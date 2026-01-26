/**
 * Helper function to check for password logs in files
 */
import * as fs from 'fs';
import * as path from 'path';

export function checkDirectoryForPasswordLogs(dir: string, excludeDirs: string[] = ['node_modules', '.git', 'scripts']): boolean {
  try {
    const files = fs.readdirSync(dir);
    let foundPasswordLog = false;

    for (const file of files) {
      const filePath = path.join(dir, file);
      const stat = fs.statSync(filePath);

      if (stat.isDirectory()) {
        if (!excludeDirs.includes(file)) {
          if (checkDirectoryForPasswordLogs(filePath, excludeDirs)) {
            foundPasswordLog = true;
          }
        }
      } else if (file.endsWith('.ts') || file.endsWith('.tsx')) {
        const content = fs.readFileSync(filePath, 'utf-8');
        // Look for console.log with actual password values (not test files)
        if (!filePath.includes('/scripts/') && !filePath.includes('/test')) {
          // Check for patterns like console.log(password) or console.log(`Password: ${password}`)
          const passwordLogPatterns = [
            /console\.log\([^)]*password[^)]*\)/i,
            /console\.error\([^)]*password[^)]*\)/i,
            /console\.warn\([^)]*password[^)]*\)/i,
          ];

          for (const pattern of passwordLogPatterns) {
            if (pattern.test(content)) {
              console.log(`  ⚠️  Found potential password log in: ${filePath}`);
              foundPasswordLog = true;
            }
          }
        }
      }
    }

    return foundPasswordLog;
  } catch (error) {
    // Ignore permission errors
    return false;
  }
}

/**
 * Helper function to check for payment detail logs in files
 */
export function checkDirectoryForPaymentLogs(dir: string, excludeDirs: string[] = ['node_modules', '.git', 'scripts']): boolean {
  try {
    const files = fs.readdirSync(dir);
    let foundPaymentLog = false;

    for (const file of files) {
      const filePath = path.join(dir, file);
      const stat = fs.statSync(filePath);

      if (stat.isDirectory()) {
        if (!excludeDirs.includes(file)) {
          if (checkDirectoryForPaymentLogs(filePath, excludeDirs)) {
            foundPaymentLog = true;
          }
        }
      } else if (file.endsWith('.ts') || file.endsWith('.tsx')) {
        const content = fs.readFileSync(filePath, 'utf-8');
        // Look for console.log with credit card or payment intent details
        if (!filePath.includes('/scripts/') && !filePath.includes('/test')) {
          const paymentLogPatterns = [
            /console\.log\([^)]*card[^)]*number[^)]*\)/i,
            /console\.log\([^)]*cvv[^)]*\)/i,
            /console\.log\([^)]*cvc[^)]*\)/i,
            /console\.log\([^)]*payment.*intent.*:.*[^}]+\}/i,
          ];

          for (const pattern of paymentLogPatterns) {
            if (pattern.test(content)) {
              console.log(`  ⚠️  Found potential payment detail log in: ${filePath}`);
              foundPaymentLog = true;
            }
          }
        }
      }
    }

    return foundPaymentLog;
  } catch (error) {
    // Ignore permission errors
    return false;
  }
}

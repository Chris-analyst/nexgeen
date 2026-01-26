import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

export interface ScanResult {
  isClean: boolean;
  threatFound: string | null;
  scanTime: number;
  engine: string;
}

export interface ScanOptions {
  enabled: boolean;
  timeout?: number; // milliseconds
}

/**
 * Virus scanning utility using ClamAV (clamscan)
 *
 * This is an OPTIONAL security feature. If ClamAV is not installed,
 * the scanner will return isClean: true with a warning message.
 *
 * To install ClamAV:
 * - macOS: brew install clamav
 * - Ubuntu/Debian: sudo apt-get install clamav clamav-daemon
 * - Windows: Download from https://www.clamav.net/downloads
 *
 * To use ClamAV in daemon mode (faster for production):
 * 1. Start clamd daemon: sudo clamd
 * 2. Set USE_CLAMD=true in environment variables
 */
class VirusScanner {
  private enabled: boolean;
  private timeout: number;
  private useClamd: boolean;

  constructor(options: ScanOptions = { enabled: true, timeout: 30000 }) {
    this.enabled = options.enabled ?? true;
    this.timeout = options.timeout ?? 30000;
    this.useClamd = process.env.USE_CLAMD === 'true';
  }

  /**
   * Scan a file buffer for malware
   * @param buffer The file buffer to scan
   * @param filename The filename (for logging)
   * @returns Scan result
   */
  async scanBuffer(buffer: Buffer, filename: string): Promise<ScanResult> {
    const startTime = Date.now();

    // If scanning is disabled, return clean with warning
    if (!this.enabled) {
      console.log(`⚠️  Virus scanning disabled - allowing file: ${filename}`);
      return {
        isClean: true,
        threatFound: null,
        scanTime: Date.now() - startTime,
        engine: 'disabled'
      };
    }

    try {
      // Try to use ClamAV
      const result = await this.scanWithClamAV(buffer, filename);
      const scanTime = Date.now() - startTime;

      if (result.isClean) {
        console.log(`✅ Virus scan passed for ${filename} (${scanTime}ms)`);
      } else {
        console.error(`🚨 VIRUS DETECTED in ${filename}: ${result.threatFound}`);
      }

      return {
        ...result,
        scanTime,
        engine: this.useClamd ? 'clamd' : 'clamscan'
      };
    } catch (error) {
      // If ClamAV is not available, log warning and allow file
      // (since this is an OPTIONAL feature)
      const message = error instanceof Error ? error.message : String(error);

      if (message.includes('not found') || message.includes('command not found')) {
        console.warn(`⚠️  ClamAV not installed - virus scanning unavailable`);
        console.warn(`⚠️  File ${filename} was NOT scanned for viruses`);
        console.warn(`💡 To enable virus scanning, install ClamAV:`);
        console.warn(`   macOS: brew install clamav`);
        console.warn(`   Ubuntu: sudo apt-get install clamav`);
        console.warn(`   Or set ENABLE_VIRUS_SCAN=false in .env`);

        return {
          isClean: true,
          threatFound: null,
          scanTime: Date.now() - startTime,
          engine: 'unavailable'
        };
      }

      // Other errors - fail closed for security
      console.error(`❌ Virus scan error for ${filename}:`, error);
      throw new Error(`Virus scan failed: ${message}`);
    }
  }

  /**
   * Scan file using ClamAV clamscan command
   */
  private async scanWithClamAV(buffer: Buffer, filename: string): Promise<Omit<ScanResult, 'scanTime' | 'engine'>> {
    // Create temp file for scanning
    const os = await import('os');
    const fs = await import('fs/promises');
    const path = await import('path');

    const tempDir = os.tmpdir();
    const tempFilePath = path.join(tempDir, `scan-${Date.now()}-${filename.replace(/[^a-zA-Z0-9.-]/g, '_')}`);

    try {
      // Write buffer to temp file
      await fs.writeFile(tempFilePath, buffer);

      // Run clamscan
      const command = this.useClamd
        ? `clamdscan --no-summary "${tempFilePath}"`
        : `clamscan --no-summary "${tempFilePath}"`;

      const { stdout, stderr } = await execAsync(command, {
        timeout: this.timeout
      });

      // Check output for virus signatures
      // ClamAV output format: /path/to/file: THREAT_NAME
      const output = stdout || stderr;
      const match = output.match(/: (.+) FOUND/);

      if (match) {
        return {
          isClean: false,
          threatFound: match[1]
        };
      }

      // Check if scan completed successfully
      if (output.includes('OK') || output.includes('No viruses')) {
        return {
          isClean: true,
          threatFound: null
        };
      }

      // If no clear result, assume clean (fail open for compatibility)
      console.warn(`⚠️  Unclear virus scan result for ${filename}:`, output);
      return {
        isClean: true,
        threatFound: null
      };
    } finally {
      // Clean up temp file
      try {
        await fs.unlink(tempFilePath);
      } catch (error) {
        console.error(`Failed to delete temp file ${tempFilePath}:`, error);
      }
    }
  }

  /**
   * Scan file using EICAR test signature (for testing only)
   * The EICAR file is a harmless test file that all antivirus software should detect
   */
  async scanEicarTest(): Promise<ScanResult> {
    // EICAR test signature
    const eicarBuffer = Buffer.from(
      'X5O!P%@AP[4\\PZX54(P^)7CC)7}$EICAR-STANDARD-ANTIVIRUS-TEST-FILE!$H+H*'
    );

    return this.scanBuffer(eicarBuffer, 'eicar-test-file.txt');
  }
}

// Singleton instance
const scanner = new VirusScanner({
  enabled: process.env.ENABLE_VIRUS_SCAN !== 'false', // Default: enabled
  timeout: parseInt(process.env.VIRUS_SCAN_TIMEOUT || '30000', 10)
});

export default scanner;

/**
 * Convenience function to scan a file buffer
 */
export async function scanFileForViruses(buffer: Buffer, filename: string): Promise<ScanResult> {
  return scanner.scanBuffer(buffer, filename);
}

/**
 * Test if virus scanning is available
 */
export async function isVirusScanningAvailable(): Promise<boolean> {
  try {
    const { exec } = await import('child_process');
    const { promisify } = await import('util');
    const execAsync = promisify(exec);

    // Try to run clamscan --version
    const useClamd = process.env.USE_CLAMD === 'true';
    const command = useClamd ? 'clamdscan --version' : 'clamscan --version';

    await execAsync(command, { timeout: 5000 });
    return true;
  } catch (error) {
    return false;
  }
}

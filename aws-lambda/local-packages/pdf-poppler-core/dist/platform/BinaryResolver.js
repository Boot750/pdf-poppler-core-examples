"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.BinaryResolver = void 0;
const path = __importStar(require("path"));
const fs = __importStar(require("fs"));
class BinaryResolver {
    constructor(config) {
        this.config = config;
    }
    resolve() {
        if (this.config.binaryPath) {
            return this.resolveCustomPath(this.config.binaryPath);
        }
        if (this.config.binaryPackage) {
            return this.resolvePackage(this.config.binaryPackage);
        }
        return this.resolvePlatformDefault();
    }
    discoverVersions(basePath) {
        try {
            const searchPath = basePath || this.getBasePath();
            if (!searchPath)
                return [];
            return this.scanVersions(searchPath);
        }
        catch (_a) {
            return [];
        }
    }
    resolveCustomPath(customPath) {
        const resolved = path.resolve(customPath);
        if (!fs.existsSync(resolved)) {
            throw new Error(`Custom binary path not found: ${resolved}`);
        }
        return this.handleAsar(resolved);
    }
    resolvePackage(packageName) {
        try {
            const pkg = require(packageName);
            if (typeof pkg.getBinaryPath === 'function') {
                return this.handleAsar(pkg.getBinaryPath());
            }
            const packageDir = path.dirname(require.resolve(packageName));
            return this.handleAsar(packageDir);
        }
        catch (e) {
            const errorMessage = e instanceof Error ? e.message : String(e);
            throw new Error(`Failed to load binary package '${packageName}': ${errorMessage}`);
        }
    }
    resolvePlatformDefault() {
        const platform = this.config.platform;
        const packageMap = {
            linux: ['pdf-poppler-binaries-aws-2', 'pdf-poppler-binaries-linux'],
            win32: ['pdf-poppler-binaries-win32'],
            darwin: ['pdf-poppler-binaries-darwin'],
        };
        const packages = packageMap[platform];
        if (!packages) {
            throw new Error(`Unsupported platform: ${platform}. ` +
                `Set binaryPath or binaryPackage to use custom binaries.`);
        }
        for (const pkgName of packages) {
            try {
                const pkg = require(pkgName);
                if (typeof pkg.getBinaryPath !== 'function') {
                    continue;
                }
                const basePath = pkg.getBinaryPath();
                return this.selectVersion(basePath);
            }
            catch (_a) {
                continue;
            }
        }
        throw new Error(`No binary package found for platform: ${platform}. ` +
            `Install one of: ${packages.join(', ')}`);
    }
    selectVersion(basePath) {
        const versions = this.scanVersions(basePath);
        const preferXvfb = this.config.preferXvfb;
        const requestedVersion = this.config.version;
        if (requestedVersion) {
            const exactMatch = versions.find((v) => v.version === requestedVersion && v.hasXvfb === preferXvfb);
            if (exactMatch) {
                return this.handleAsar(path.join(exactMatch.path, 'bin'));
            }
            const anyMatch = versions.find((v) => v.version === requestedVersion);
            if (anyMatch) {
                return this.handleAsar(path.join(anyMatch.path, 'bin'));
            }
            const availableVersions = [...new Set(versions.map((v) => v.version))];
            throw new Error(`Requested poppler version ${requestedVersion} not found. ` +
                `Available: ${availableVersions.length > 0 ? availableVersions.join(', ') : 'none'}`);
        }
        for (const v of versions) {
            if (v.hasXvfb === preferXvfb) {
                return this.handleAsar(path.join(v.path, 'bin'));
            }
        }
        if (versions.length > 0) {
            return this.handleAsar(path.join(versions[0].path, 'bin'));
        }
        return this.legacyFallback(basePath);
    }
    legacyFallback(basePath) {
        const preferXvfb = this.config.preferXvfb;
        const isWindows = this.config.platform === 'win32';
        const binaryName = isWindows ? 'pdftocairo.exe' : 'pdftocairo';
        const candidates = preferXvfb
            ? ['poppler-xvfb-latest', 'poppler-latest', 'poppler-0.51']
            : ['poppler-latest', 'poppler-xvfb-latest', 'poppler-0.51', 'poppler-0.66'];
        for (const folder of candidates) {
            const binPath = path.join(basePath, folder, 'bin', binaryName);
            if (fs.existsSync(binPath)) {
                return this.handleAsar(path.join(basePath, folder, 'bin'));
            }
        }
        return this.handleAsar(basePath);
    }
    scanVersions(basePath) {
        const versions = [];
        const isWindows = this.config.platform === 'win32';
        const binaryName = isWindows ? 'pdftocairo.exe' : 'pdftocairo';
        try {
            const entries = fs.readdirSync(basePath);
            for (const entry of entries) {
                const match = entry.match(/^poppler-(\d+\.\d+)(-xvfb)?$/);
                if (match) {
                    const versionPath = path.join(basePath, entry);
                    const binPath = path.join(versionPath, 'bin', binaryName);
                    if (fs.existsSync(binPath)) {
                        versions.push({
                            version: match[1],
                            hasXvfb: match[2] === '-xvfb',
                            path: versionPath,
                        });
                    }
                }
            }
        }
        catch (_a) {
        }
        return versions.sort((a, b) => {
            const [aMajor, aMinor] = a.version.split('.').map(Number);
            const [bMajor, bMinor] = b.version.split('.').map(Number);
            return bMajor - aMajor || bMinor - aMinor;
        });
    }
    getBasePath() {
        if (this.config.binaryPath) {
            const parentDir = path.dirname(this.config.binaryPath);
            if (this.config.binaryPath.endsWith('bin')) {
                return path.dirname(parentDir);
            }
            return parentDir;
        }
        const platform = this.config.platform;
        const packages = {
            linux: 'pdf-poppler-binaries-linux',
            win32: 'pdf-poppler-binaries-win32',
            darwin: 'pdf-poppler-binaries-darwin',
        };
        try {
            const pkg = require(packages[platform]);
            if (typeof pkg.getBinaryPath === 'function') {
                return pkg.getBinaryPath();
            }
        }
        catch (_a) {
        }
        return null;
    }
    handleAsar(p) {
        return p.replace('.asar', '.asar.unpacked');
    }
}
exports.BinaryResolver = BinaryResolver;

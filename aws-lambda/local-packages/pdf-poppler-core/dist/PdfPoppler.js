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
exports.PdfPoppler = void 0;
const os = __importStar(require("os"));
const path = __importStar(require("path"));
const fs = __importStar(require("fs"));
const child_process_1 = require("child_process");
const PdfPopplerConfig_1 = require("./PdfPopplerConfig");
const BinaryResolver_1 = require("./platform/BinaryResolver");
const EnvironmentDetector_1 = require("./platform/EnvironmentDetector");
const FORMATS = ['png', 'jpeg', 'tiff', 'pdf', 'ps', 'eps', 'svg'];
class PdfPoppler {
    constructor(config = {}) {
        this.envDetector = new EnvironmentDetector_1.EnvironmentDetector();
        this.resolvedConfig = this.resolveConfig(config);
        const resolver = new BinaryResolver_1.BinaryResolver(this.resolvedConfig);
        this.binaryPath = resolver.resolve();
        this.execOptions = this.buildExecOptions();
        this.ensureExecutable();
    }
    static configure() {
        return (0, PdfPopplerConfig_1.configure)();
    }
    static fromConfig(builder) {
        return new PdfPoppler(builder.build());
    }
    static forLambda(config = {}) {
        return new PdfPoppler({
            isLambda: true,
            preferXvfb: true,
            ...config,
        });
    }
    static forCI(config = {}) {
        return new PdfPoppler({
            isCI: true,
            preferXvfb: true,
            ...config,
        });
    }
    static autoDetect() {
        return new PdfPoppler();
    }
    static withBinaryPath(binaryPath, config = {}) {
        return new PdfPoppler({
            binaryPath,
            ...config,
        });
    }
    async info(file) {
        const validatedFile = this.validatePdfPath(file);
        const binary = path.join(this.binaryPath, this.getBinaryName('pdfinfo'));
        return new Promise((resolve, reject) => {
            (0, child_process_1.execFile)(binary, [validatedFile], this.execOptions, (error, stdout, stderr) => {
                if (error) {
                    return reject(this.wrapError(error, stderr));
                }
                resolve(this.parseInfo(stdout));
            });
        });
    }
    async convert(file, options = {}) {
        const validatedFile = this.validatePdfPath(file);
        const validatedOutDir = this.validateOutputDir(options.out_dir || path.dirname(validatedFile));
        const validatedPrefix = this.validateOutputPrefix(options.out_prefix ||
            path.basename(validatedFile, path.extname(validatedFile)));
        const opts = this.mergeConvertOptions(options, validatedOutDir, validatedPrefix);
        const args = this.buildConvertArgs(validatedFile, opts);
        const { command, execArgs, execOptions } = this.prepareConvertExecution(args);
        return new Promise((resolve, reject) => {
            (0, child_process_1.execFile)(command, execArgs, execOptions, (error, stdout, stderr) => {
                if (error) {
                    return reject(this.wrapError(error, stderr));
                }
                resolve(stdout);
            });
        });
    }
    async imgdata(file) {
        const validatedFile = this.validatePdfPath(file);
        const binary = path.join(this.binaryPath, this.getBinaryName('pdfimages'));
        return new Promise((resolve, reject) => {
            (0, child_process_1.execFile)(binary, [validatedFile, '-list'], this.execOptions, (error, stdout, stderr) => {
                if (error) {
                    return reject(this.wrapError(error, stderr));
                }
                resolve(this.parseImgdata(stdout));
            });
        });
    }
    getPath() {
        return this.binaryPath;
    }
    getExecOptions() {
        return { ...this.execOptions };
    }
    isLambdaEnvironment() {
        return this.resolvedConfig.isLambda;
    }
    hasBundledXvfb() {
        return (this.binaryPath.includes('-xvfb') ||
            this.binaryPath.includes('poppler-xvfb'));
    }
    getVersion() {
        const match = this.binaryPath.match(/poppler-(\d+\.\d+)/);
        return match ? match[1] : null;
    }
    getAvailableVersions() {
        const resolver = new BinaryResolver_1.BinaryResolver(this.resolvedConfig);
        return resolver.discoverVersions();
    }
    getConfig() {
        return { ...this.resolvedConfig };
    }
    resolveConfig(userConfig) {
        var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q, _r, _s, _t, _u, _v;
        const envConfig = this.loadEnvironmentConfig();
        const platform = ((_b = (_a = userConfig.platform) !== null && _a !== void 0 ? _a : envConfig.platform) !== null && _b !== void 0 ? _b : os.platform());
        const isLambda = (_d = (_c = userConfig.isLambda) !== null && _c !== void 0 ? _c : envConfig.isLambda) !== null && _d !== void 0 ? _d : this.envDetector.isLambda();
        const isCI = (_f = (_e = userConfig.isCI) !== null && _e !== void 0 ? _e : envConfig.isCI) !== null && _f !== void 0 ? _f : this.envDetector.isCI();
        const isHeadless = isLambda || isCI;
        const preferXvfb = (_h = (_g = userConfig.preferXvfb) !== null && _g !== void 0 ? _g : envConfig.preferXvfb) !== null && _h !== void 0 ? _h : (isHeadless ? process.env.POPPLER_PREFER_XVFB !== 'false' : false);
        return {
            platform,
            isLambda,
            isCI,
            preferXvfb,
            binaryPath: (_j = userConfig.binaryPath) !== null && _j !== void 0 ? _j : envConfig.binaryPath,
            binaryPackage: (_k = userConfig.binaryPackage) !== null && _k !== void 0 ? _k : envConfig.binaryPackage,
            version: (_l = userConfig.version) !== null && _l !== void 0 ? _l : envConfig.version,
            execOptions: {
                encoding: 'utf8',
                maxBuffer: (_q = (_o = (_m = userConfig.execOptions) === null || _m === void 0 ? void 0 : _m.maxBuffer) !== null && _o !== void 0 ? _o : (_p = envConfig.execOptions) === null || _p === void 0 ? void 0 : _p.maxBuffer) !== null && _q !== void 0 ? _q : 5000 * 1024,
                timeout: (_s = (_r = userConfig.execOptions) === null || _r === void 0 ? void 0 : _r.timeout) !== null && _s !== void 0 ? _s : (_t = envConfig.execOptions) === null || _t === void 0 ? void 0 : _t.timeout,
                env: { ...(_u = envConfig.execOptions) === null || _u === void 0 ? void 0 : _u.env, ...(_v = userConfig.execOptions) === null || _v === void 0 ? void 0 : _v.env },
            },
        };
    }
    loadEnvironmentConfig() {
        return {
            binaryPath: process.env.POPPLER_BINARY_PATH,
            binaryPackage: process.env.POPPLER_BINARY_PACKAGE,
            version: process.env.POPPLER_VERSION,
            preferXvfb: process.env.POPPLER_PREFER_XVFB !== undefined
                ? process.env.POPPLER_PREFER_XVFB === 'true'
                : undefined,
        };
    }
    buildExecOptions() {
        const options = {
            encoding: this.resolvedConfig.execOptions.encoding,
            maxBuffer: this.resolvedConfig.execOptions.maxBuffer,
            timeout: this.resolvedConfig.execOptions.timeout,
            shell: false,
        };
        if (this.resolvedConfig.platform === 'linux') {
            options.env = this.buildLinuxEnv();
        }
        else {
            options.env = { ...process.env };
        }
        if (this.resolvedConfig.execOptions.env) {
            options.env = { ...options.env, ...this.resolvedConfig.execOptions.env };
        }
        return options;
    }
    buildLinuxEnv() {
        const env = { ...process.env };
        const popplerDir = this.binaryPath.replace(/[\/\\]bin$/, '');
        const libPath = path.join(popplerDir, 'lib');
        if (fs.existsSync(libPath)) {
            env.LD_LIBRARY_PATH = env.LD_LIBRARY_PATH
                ? `${libPath}:${env.LD_LIBRARY_PATH}`
                : libPath;
        }
        if (this.resolvedConfig.isLambda) {
            env.DISPLAY = ':99';
            env.XAUTHORITY = '/tmp/.Xauth';
            if (fs.existsSync('/opt/lib')) {
                env.LD_LIBRARY_PATH = `/opt/lib:${env.LD_LIBRARY_PATH || ''}`;
            }
            const xkbPath = path.join(popplerDir, 'share', 'xkb');
            if (fs.existsSync(xkbPath)) {
                env.XKB_CONFIG_ROOT = xkbPath;
            }
        }
        return env;
    }
    getBinaryName(base) {
        return this.resolvedConfig.platform === 'win32' ? `${base}.exe` : base;
    }
    ensureExecutable() {
        if (this.resolvedConfig.platform === 'win32')
            return;
        try {
            const popplerDir = this.binaryPath.replace(/[\/\\]bin$/, '');
            const { spawn } = require('child_process');
            spawn('chmod', ['-R', '755', popplerDir], { stdio: 'ignore' });
        }
        catch (_a) {
        }
    }
    validatePdfPath(file) {
        if (typeof file !== 'string') {
            throw new Error('File path must be a string');
        }
        if (file.includes('\0')) {
            throw new Error('Invalid file path: null bytes detected');
        }
        const resolved = path.resolve(file);
        if (!fs.existsSync(resolved)) {
            throw new Error(`File not found: ${resolved}`);
        }
        const stats = fs.statSync(resolved);
        if (!stats.isFile()) {
            throw new Error('Path is not a file');
        }
        if (!resolved.toLowerCase().endsWith('.pdf')) {
            throw new Error('File must have .pdf extension');
        }
        return resolved;
    }
    validateOutputDir(outDir) {
        if (typeof outDir !== 'string') {
            throw new Error('Output directory must be a string');
        }
        if (outDir.includes('\0')) {
            throw new Error('Invalid output directory: null bytes detected');
        }
        const resolved = path.resolve(outDir);
        if (!fs.existsSync(resolved)) {
            throw new Error(`Output directory not found: ${resolved}`);
        }
        const stats = fs.statSync(resolved);
        if (!stats.isDirectory()) {
            throw new Error('Output path is not a directory');
        }
        return resolved;
    }
    validateOutputPrefix(prefix) {
        if (typeof prefix !== 'string') {
            throw new Error('Output prefix must be a string');
        }
        if (prefix.includes('\0')) {
            throw new Error('Invalid output prefix: null bytes detected');
        }
        if (prefix.includes('/') || prefix.includes('\\') || prefix.includes('..')) {
            throw new Error('Output prefix cannot contain path separators');
        }
        return prefix;
    }
    parseInfo(stdout) {
        const lines = stdout.split(/\r?\n/);
        const info = {};
        for (const line of lines) {
            const colonIdx = line.indexOf(':');
            if (colonIdx > 0) {
                const key = line.substring(0, colonIdx).replace(/ /g, '_').toLowerCase();
                const value = line.substring(colonIdx + 1).trim();
                info[key] = value;
            }
        }
        if (info.page_size && typeof info.page_size === 'string') {
            const dims = info.page_size.split('x');
            info.width_in_pts = parseFloat(dims[0]);
            info.height_in_pts = parseFloat(dims[1]);
        }
        return info;
    }
    parseImgdata(stdout) {
        const lines = stdout.trim().split(/\r?\n/);
        if (lines.length < 2)
            return [];
        const headers = lines[0].replace(/  +/g, ' ').trim().split(' ');
        const data = [];
        for (let i = 2; i < lines.length; i++) {
            const values = lines[i].replace(/  +/g, ' ').trim().split(' ');
            const row = {};
            headers.forEach((header, idx) => {
                row[header] = values[idx] || '';
            });
            data.push(row);
        }
        return data;
    }
    mergeConvertOptions(opts, outDir, outPrefix) {
        var _a, _b;
        const format = FORMATS.includes(opts.format)
            ? opts.format
            : 'jpeg';
        const scalableFormats = ['png', 'jpeg', 'tiff'];
        let scale;
        if (opts.scale === null || !scalableFormats.includes(format)) {
            scale = null;
        }
        else {
            scale = (_a = opts.scale) !== null && _a !== void 0 ? _a : 1024;
        }
        return {
            format,
            scale,
            out_dir: outDir,
            out_prefix: outPrefix,
            page: (_b = opts.page) !== null && _b !== void 0 ? _b : null,
        };
    }
    buildConvertArgs(file, opts) {
        const args = [`-${opts.format}`];
        if (opts.page !== null) {
            args.push('-f', String(parseInt(String(opts.page))));
            args.push('-l', String(parseInt(String(opts.page))));
        }
        if (opts.scale !== null) {
            args.push('-scale-to', String(parseInt(String(opts.scale))));
        }
        args.push(file);
        args.push(path.join(opts.out_dir, opts.out_prefix));
        return args;
    }
    prepareConvertExecution(args) {
        let command = path.join(this.binaryPath, this.getBinaryName('pdftocairo'));
        let execArgs = args;
        let execOptions = { ...this.execOptions };
        const useXvfb = this.resolvedConfig.preferXvfb !== false &&
            this.envDetector.needsVirtualDisplay() &&
            this.resolvedConfig.platform === 'linux';
        if (useXvfb) {
            const xvfbResult = this.setupXvfb(command, args, execOptions);
            command = xvfbResult.command;
            execArgs = xvfbResult.args;
            execOptions = xvfbResult.options;
        }
        return { command, execArgs, execOptions };
    }
    fixScriptLineEndings(scriptPath) {
        try {
            const scriptContent = fs.readFileSync(scriptPath, 'utf8');
            if (scriptContent.includes('\r')) {
                const fixedContent = scriptContent
                    .replace(/\r\n/g, '\n')
                    .replace(/\r/g, '\n');
                const tempScript = '/tmp/xvfb-run-fixed';
                fs.writeFileSync(tempScript, fixedContent, { mode: 0o755 });
                return tempScript;
            }
        }
        catch (_a) {
        }
        return scriptPath;
    }
    setupXvfb(originalCommand, args, options) {
        const bundledXvfb = path.join(this.binaryPath, 'xvfb-run');
        const xvfbPaths = [bundledXvfb, '/opt/bin/xvfb-run', '/usr/bin/xvfb-run'];
        for (const xvfbPath of xvfbPaths) {
            if (fs.existsSync(xvfbPath)) {
                const newOptions = {
                    ...options,
                    env: { ...options.env, DISPLAY: ':99' },
                };
                const scriptPath = this.fixScriptLineEndings(xvfbPath);
                const wasFixed = scriptPath !== xvfbPath;
                if (wasFixed || xvfbPath === bundledXvfb) {
                    return {
                        command: '/bin/bash',
                        args: [scriptPath, originalCommand, ...args],
                        options: newOptions,
                    };
                }
                else {
                    return {
                        command: xvfbPath,
                        args: [
                            '-a',
                            '--server-args=-screen 0 1024x768x24',
                            originalCommand,
                            ...args,
                        ],
                        options: newOptions,
                    };
                }
            }
        }
        return {
            command: originalCommand,
            args,
            options: {
                ...options,
                env: { ...options.env, DISPLAY: ':99', XAUTHORITY: '/tmp/.Xauth' },
            },
        };
    }
    wrapError(error, stderr) {
        const message = stderr
            ? `${error.message}\nStderr: ${stderr}`
            : error.message;
        const wrapped = new Error(message);
        wrapped.stack = error.stack;
        return wrapped;
    }
}
exports.PdfPoppler = PdfPoppler;

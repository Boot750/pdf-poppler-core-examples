"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PdfPopplerConfigBuilder = void 0;
exports.configure = configure;
class PdfPopplerConfigBuilder {
    constructor() {
        this.config = {};
    }
    withOsBinary() {
        delete this.config.binaryPath;
        delete this.config.binaryPackage;
        return this;
    }
    withBinaryPath(binaryPath) {
        this.config.binaryPath = binaryPath;
        delete this.config.binaryPackage;
        return this;
    }
    withBinaryPackage(packageName) {
        this.config.binaryPackage = packageName;
        delete this.config.binaryPath;
        return this;
    }
    withPreferXvfb(prefer = true) {
        this.config.preferXvfb = prefer;
        return this;
    }
    withVersion(version) {
        this.config.version = version;
        return this;
    }
    withPlatform(platform) {
        this.config.platform = platform;
        return this;
    }
    withLambda(isLambda = true) {
        this.config.isLambda = isLambda;
        return this;
    }
    withCI(isCI = true) {
        this.config.isCI = isCI;
        return this;
    }
    withEnv(env) {
        var _a;
        this.config.execOptions = {
            ...this.config.execOptions,
            env: { ...(_a = this.config.execOptions) === null || _a === void 0 ? void 0 : _a.env, ...env },
        };
        return this;
    }
    withMaxBuffer(bytes) {
        this.config.execOptions = {
            ...this.config.execOptions,
            maxBuffer: bytes,
        };
        return this;
    }
    withTimeout(ms) {
        this.config.execOptions = {
            ...this.config.execOptions,
            timeout: ms,
        };
        return this;
    }
    withExecOptions(options) {
        this.config.execOptions = { ...this.config.execOptions, ...options };
        return this;
    }
    build() {
        return { ...this.config };
    }
}
exports.PdfPopplerConfigBuilder = PdfPopplerConfigBuilder;
function configure() {
    return new PdfPopplerConfigBuilder();
}

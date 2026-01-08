"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EnvironmentDetector = void 0;
class EnvironmentDetector {
    isLambda() {
        return !!(process.env.AWS_LAMBDA_FUNCTION_NAME ||
            process.env.AWS_LAMBDA_RUNTIME_API ||
            process.env.LAMBDA_RUNTIME_DIR ||
            process.env._LAMBDA_SERVER_PORT);
    }
    isCI() {
        return !!(process.env.CI === 'true' ||
            process.env.GITHUB_ACTIONS === 'true' ||
            process.env.TRAVIS ||
            process.env.CIRCLECI ||
            process.env.GITLAB_CI ||
            process.env.JENKINS_URL ||
            process.env.BUILDKITE ||
            process.env.TF_BUILD);
    }
    isElectron() {
        return !!process.versions.electron;
    }
    isJest() {
        return !!process.env.JEST_WORKER_ID;
    }
    needsVirtualDisplay() {
        return (!process.env.DISPLAY &&
            process.platform === 'linux' &&
            (this.isLambda() || this.isCI() || this.isJest()));
    }
}
exports.EnvironmentDetector = EnvironmentDetector;

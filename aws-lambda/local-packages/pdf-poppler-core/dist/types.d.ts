export type Platform = 'win32' | 'darwin' | 'linux';
export type OutputFormat = 'png' | 'jpeg' | 'tiff' | 'pdf' | 'ps' | 'eps' | 'svg';
export interface PdfPopplerConfig {
    binaryPath?: string;
    binaryPackage?: string;
    version?: string;
    preferXvfb?: boolean;
    platform?: Platform;
    isLambda?: boolean;
    isCI?: boolean;
    execOptions?: ExecOptions;
}
export interface ExecOptions {
    encoding?: BufferEncoding;
    maxBuffer?: number;
    timeout?: number;
    env?: NodeJS.ProcessEnv;
}
export interface ConvertOptions {
    format?: OutputFormat;
    scale?: number | null;
    out_dir?: string | null;
    out_prefix?: string | null;
    page?: number | null;
}
export interface PdfInfo {
    pages: string;
    page_size: string;
    width_in_pts: number;
    height_in_pts: number;
    title?: string;
    author?: string;
    creator?: string;
    producer?: string;
    creation_date?: string;
    mod_date?: string;
    [key: string]: string | number | undefined;
}
export interface ImageData {
    page: string;
    num: string;
    type: string;
    width: string;
    height: string;
    color: string;
    comp: string;
    bpc: string;
    enc: string;
    interp: string;
    object: string;
    ID: string;
    'x-ppi': string;
    'y-ppi': string;
    size: string;
    ratio: string;
    [key: string]: string;
}
export interface VersionInfo {
    version: string;
    hasXvfb: boolean;
    path: string;
}
export interface ResolvedConfig {
    platform: Platform;
    isLambda: boolean;
    isCI: boolean;
    preferXvfb: boolean;
    binaryPath?: string;
    binaryPackage?: string;
    version?: string;
    execOptions: Required<Pick<ExecOptions, 'encoding' | 'maxBuffer'>> & ExecOptions;
}

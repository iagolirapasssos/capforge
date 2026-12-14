export declare const VERSION: string;
export declare const WORKFLOW_FILE: string;
export declare const WORKFLOW_YAML: string;

export type FileContent = string | Uint8Array | ArrayBuffer | Blob;
export type FileInput = Array<{ path: string; content: FileContent }> | Record<string, FileContent>;

export interface BuildOptions {
  platforms?: Array<'android' | 'ios'>;
  androidFormats?: Array<'apk' | 'aab'>;
  buildType?: 'release' | 'debug';
  appId?: string;
  appName?: string;
  projectDir?: string;
  webDir?: string;
  capacitorVersion?: string;
  releaseTag?: string;
}

export interface CompileOptions extends BuildOptions {
  private?: boolean;
  replace?: boolean;
  onProgress?: (p: { stage: 'repo' | 'upload' | 'dispatch' | 'running' | 'done'; run?: any; jobs?: any[]; [k: string]: any }) => void;
  onUpload?: (p: { done: number; total: number; path: string }) => void;
}

export interface CompileResult {
  buildId: string;
  run: any;
  success: boolean;
  runUrl: string;
  artifacts: Array<{ id: number; name: string; size_in_bytes: number; page_url: string; [k: string]: any }>;
  release: null | { tag_name: string; html_url: string; files: Array<{ name: string; size: number; url: string }> };
}

export declare class CapForgeError extends Error {
  status?: number;
  response?: any;
  hint?: string;
}

export declare class CapForge {
  constructor(opts: { token: string; repo: string; owner?: string; branch?: string; apiBase?: string; fetch?: typeof fetch });
  owner: string | null;
  repo: string;
  branch: string;
  readonly slug: string;
  request(method: string, path: string, body?: any, opts?: { accept?: string; raw?: boolean }): Promise<any>;
  ensureRepo(opts?: { private?: boolean; description?: string }): Promise<any>;
  pushFiles(files: FileInput, opts?: { message?: string; replace?: boolean; includeWorkflow?: boolean; onProgress?: (p: { done: number; total: number; path: string }) => void }): Promise<any>;
  installWorkflow(): Promise<any>;
  build(opts?: BuildOptions): Promise<{ buildId: string; run: any }>;
  getRun(runId: number): Promise<any>;
  getJobs(runId: number): Promise<any[]>;
  waitForRun(runId: number, opts?: { onProgress?: (s: { run: any; jobs: any[] }) => void; interval?: number; timeout?: number; signal?: AbortSignal }): Promise<any>;
  cancelRun(runId: number): Promise<null>;
  listArtifacts(runId: number): Promise<CompileResult['artifacts']>;
  downloadArtifact(artifactId: number): Promise<ArrayBuffer>;
  /** Download the binaries a build saved on its output branch (works in the browser). */
  /** Compile an App Inventor extension (.aix) for Android, with its Swift code for iOS. */
  compileAppInventorExtension(ext: {
    package: string; className: string; java: string; swift?: string;
    description?: string; version?: number;
  }, options?: {
    private?: boolean; outputBranch?: string; appinventorSources?: string; appinventorRef?: string;
    onProgress?: (p: { stage: string; [k: string]: any }) => void;
    onUpload?: (p: any) => void;
  }): Promise<{ buildId: string; run: any; success: boolean; artifacts: any[]; release: any; runUrl: string }>;
  downloadOutputs(buildId?: string, o?: { branch?: string }): Promise<Array<{ name: string; size: number; data: ArrayBuffer }>>;
  getRelease(tag: string): Promise<NonNullable<CompileResult['release']>>;
  getJobLog(jobId: number): Promise<string>;
  compile(files: FileInput, options?: CompileOptions): Promise<CompileResult>;
  buildAppInventor(options?: AppInventorBuildOptions): Promise<{ buildId: string; run: any }>;
  compileAppInventor(aia: Blob | ArrayBuffer | Uint8Array, options?: AppInventorBuildOptions): Promise<CompileResult>;
  static filesFromFileList(list: FileList | File[]): Promise<Array<{ path: string; content: File }>>;
  static filesFromDirectory(dir: string): Promise<Array<{ path: string; content: Uint8Array }>>;
}

export default CapForge;

export interface AppInventorBuildOptions {
  formats?: Array<'apk' | 'aab'>;
  projectFile?: string;
  outputName?: string;
  releaseTag?: string;
  buildserverUrl?: string;
  /** Also save the binaries on this branch so the browser can download them with downloadOutputs() */
  outputBranch?: string;
  private?: boolean;
  onProgress?: (p: { stage: string; [k: string]: any }) => void;
  onUpload?: (info: { done: number; total: number; path: string }) => void;
}
export declare const AI_WORKFLOW_FILE: string;
export declare const AI_WORKFLOW_YAML: string;
export declare const AI_BUILDSERVER_URL: string;

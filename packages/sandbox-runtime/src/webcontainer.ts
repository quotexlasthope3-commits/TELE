import { WebContainer } from '@webcontainer/api';

export class SandboxRuntime {
  private container: WebContainer | null = null;
  private bootPromise: Promise<WebContainer> | null = null;

  async boot(): Promise<WebContainer> {
    if (this.container) return this.container;
    if (this.bootPromise) return this.bootPromise;

    this.bootPromise = WebContainer.boot();
    this.container = await this.bootPromise;
    return this.container;
  }

  async writeFiles(fileTree: Record<string, string>): Promise<void> {
    const container = await this.boot();

    // Write files sequentially to avoid race conditions
    for (const [path, content] of Object.entries(fileTree)) {
      const dirs = path.split('/').slice(0, -1);
      if (dirs.length > 0) {
        await container.fs.mkdir(dirs.join('/'), { recursive: true });
      }
      await container.fs.writeFile(path, content);
    }
  }

  async installDependencies(): Promise<void> {
    const container = await this.boot();
    const install = await container.spawn('npm', ['install']);

    return new Promise((resolve, reject) => {
      install.output.pipeTo(new WritableStream({
        write(data) {
          console.log('[install]', data);
        }
      }));
      install.exit.then((code) => {
        if (code === 0) resolve();
        else reject(new Error(`npm install exited with code ${code}`));
      });
    });
  }

  async startDevServer(): Promise<{ url: string; port: number }> {
    const container = await this.boot();

    container.on('server-ready', (port, url) => {
      console.log(`Dev server ready at ${url}`);
    });

    const dev = await container.spawn('npm', ['run', 'dev']);

    dev.output.pipeTo(new WritableStream({
      write(data) {
        console.log('[dev]', data);
      }
    }));

    // Wait for server-ready event or timeout
    return new Promise((resolve) => {
      const timeout = setTimeout(() => resolve({ url: '', port: 3000 }), 30000);
      container.on('server-ready', (port, url) => {
        clearTimeout(timeout);
        resolve({ url, port });
      });
    });
  }

  async readFile(path: string): Promise<string> {
    const container = await this.boot();
    return container.fs.readFile(path, 'utf-8');
  }

  async writeFile(path: string, content: string): Promise<void> {
    const container = await this.boot();
    await container.fs.writeFile(path, content);
  }

  async build(): Promise<{ success: boolean; logs: string }> {
    const container = await this.boot();
    const build = await container.spawn('npm', ['run', 'build']);

    let logs = '';
    return new Promise((resolve) => {
      build.output.pipeTo(new WritableStream({
        write(data) {
          logs += data;
        }
      }));
      build.exit.then((code) => {
        resolve({ success: code === 0, logs });
      });
    });
  }

  destroy() {
    // WebContainer teardown if needed
    this.container = null;
    this.bootPromise = null;
  }
}

import { Injectable } from '@nestjs/common';
import axios from 'axios';

@Injectable()
export class GithubService {
  private api(token: string) {
    return axios.create({
      baseURL: 'https://api.github.com',
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json' },
    });
  }

  async createRepo(token: string, name: string, isPrivate = true) {
    const res = await this.api(token).post('/user/repos', {
      name,
      private: isPrivate,
      auto_init: false,
    });
    return res.data;
  }

  async pushFiles(token: string, owner: string, repo: string, files: Record<string, string>, message = 'Initial commit') {
    const api = this.api(token);

    // Get latest commit SHA
    const refRes = await api.get(`/repos/${owner}/${repo}/git/refs/heads/main`);
    const latestCommitSha = refRes.data.object.sha;

    // Get tree SHA
    const commitRes = await api.get(`/repos/${owner}/${repo}/git/commits/${latestCommitSha}`);
    const baseTreeSha = commitRes.data.tree.sha;

    // Create blobs for each file
    const treeItems = [];
    for (const [path, content] of Object.entries(files)) {
      const blobRes = await api.post(`/repos/${owner}/${repo}/git/blobs`, {
        content: Buffer.from(content).toString('base64'),
        encoding: 'base64',
      });
      treeItems.push({ path, mode: '100644', type: 'blob', sha: blobRes.data.sha });
    }

    // Create new tree
    const treeRes = await api.post(`/repos/${owner}/${repo}/git/trees`, {
      base_tree: baseTreeSha,
      tree: treeItems,
    });

    // Create commit
    const newCommitRes = await api.post(`/repos/${owner}/${repo}/git/commits`, {
      message,
      tree: treeRes.data.sha,
      parents: [latestCommitSha],
    });

    // Update ref
    await api.patch(`/repos/${owner}/${repo}/git/refs/heads/main`, {
      sha: newCommitRes.data.sha,
    });

    return newCommitRes.data;
  }

  async getUser(token: string) {
    const res = await this.api(token).get('/user');
    return res.data;
  }
}

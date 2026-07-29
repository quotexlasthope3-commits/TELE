import { Injectable } from '@nestjs/common';
import axios from 'axios';

const RAILWAY_API = 'https://backboard.railway.app/graphql/v2';

@Injectable()
export class RailwayService {
  private api(token: string) {
    return axios.create({
      baseURL: RAILWAY_API,
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    });
  }

  async createProject(token: string, name: string) {
    const res = await this.api(token).post('', {
      query: `
        mutation projectCreate($input: ProjectCreateInput!) {
          projectCreate(input: $input) { id name }
        }
      `,
      variables: { input: { name } },
    });
    return res.data.data.projectCreate;
  }

  async createService(token: string, projectId: string, repo: string) {
    const res = await this.api(token).post('', {
      query: `
        mutation serviceCreate($input: ServiceCreateInput!) {
          serviceCreate(input: $input) { id name }
        }
      `,
      variables: {
        input: {
          projectId,
          source: { repo },
          name: 'web',
        },
      },
    });
    return res.data.data.serviceCreate;
  }

  async setEnvVars(token: string, serviceId: string, envs: Record<string, string>) {
    const variables = Object.entries(envs).map(([name, value]) => ({
      serviceId,
      name,
      value,
    }));

    const res = await this.api(token).post('', {
      query: `
        mutation variableCollectionUpsert($input: VariableCollectionUpsertInput!) {
          variableCollectionUpsert(input: $input) { __typename }
        }
      `,
      variables: { input: { projectId: '', environmentId: '', serviceId: variables[0]?.serviceId, variables } },
    });
    return res.data;
  }

  async getDeployments(token: string, serviceId: string) {
    const res = await this.api(token).post('', {
      query: `
        query deployments($input: DeploymentListInput!) {
          deployments(input: $input) { edges { node { id status url } } }
        }
      `,
      variables: { input: { serviceId } },
    });
    return res.data.data.deployments.edges.map((e: any) => e.node);
  }
}

export interface Repository {
  id: number;
  name: string;
  full_name: string;
  default_branch: string;
  private: boolean;
  fork: boolean;
}

export interface CreateRepositoryInput {
  name: string;
  private?: boolean;
}

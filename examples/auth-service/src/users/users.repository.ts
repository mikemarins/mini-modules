export interface User {
  id: string;
  email: string;
  passwordHash: string;
}

export class UsersRepository {
  constructor(private users: User[] = []) {}

  // @req REQ-USERS-001
  findByEmail(email: string): User | undefined {
    const normalized = email.trim().toLowerCase();
    return this.users.find((u) => u.email === normalized);
  }
}

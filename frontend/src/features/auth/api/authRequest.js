export class AuthRequest {
    constructor(name, password, isAdmin) {
        this.name = name;
        this.password = password;
        this.isAdmin = isAdmin;
    }
}

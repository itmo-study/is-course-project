package io.github.itmostudy.dbd.auth;

import io.github.itmostudy.dbd.common.exception.AuthenticationException;
import io.github.itmostudy.dbd.common.exception.ResourceConflictException;
import io.github.itmostudy.dbd.user.User;
import io.github.itmostudy.dbd.user.UserRole;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.transaction.Transactional;
import java.util.EnumSet;
import java.util.List;
import java.util.Optional;
import org.mindrot.jbcrypt.BCrypt;

@ApplicationScoped
public class AuthService {
    @Inject
    private JwtService jwtService;

    @PersistenceContext
    private EntityManager em;

    @Transactional
    public SignInResponse signIn(AuthRequest request) {
        User user = findUserByName(request.getName())
                .filter(account -> BCrypt.checkpw(request.getPassword(), account.getPassword()))
                .orElseThrow(() -> new AuthenticationException("Invalid username or password"));
        return new SignInResponse(jwtService.issue(user), List.copyOf(user.getRoles()));
    }

    @Transactional
    public String signUp(AuthRequest request) {
        String username = request.getName();
        // TODO: отсутствует проверочка
        /*        User mUser = getUserByName(user.getUsername());
        AdminRegistrationRequest mAdminRegistrationRequest = getAdminRegistrationRequestByName(user.getUsername());

        if (mUser != null || mAdminRegistrationRequest != null) {
            System.out.println("meow1: " + mUser == null ? "null" : mUser.toString());
            System.out.println("meow2: " + mAdminRegistrationRequest == null ? "null" : mAdminRegistrationRequest.toString());
            return "User already exists";
        }*/

        if (findUserByName(username).isPresent()) {
            throw new ResourceConflictException("User already exists");
        }

        boolean adminRequested = "true".equals(request.getIsAdmin());
        // если роль админа есть и админы в системе существуют, создаем заявку
        if (adminRequested && hasAdmins()) {
            if (hasAdminRegistrationRequest(username)) {
                throw new ResourceConflictException("Admin registration already requested");
            }
            em.persist(new AdminRegistrationRequest(username, hashPassword(request.getPassword())));
            return "Successfully requested admin rights";
        }

        // если нет роли админа, то создаем пользователя
        User user = new User();
        user.setUsername(username);
        user.setPassword(hashPassword(request.getPassword()));
        user.setRoles(EnumSet.of(UserRole.ROLE_USER));
        // если роль админа есть и админов в системе нет, создаем админа
        if (adminRequested) {
            user.getRoles().add(UserRole.ROLE_ADMIN);
        }
        em.persist(user);
        return adminRequested ? "Admin successfully signed up" : "User successfully signed up";
    }

    private String hashPassword(String password) {
        return BCrypt.hashpw(password, BCrypt.gensalt());
    }

    private Optional<User> findUserByName(String name) {
        return em
                .createQuery("SELECT u FROM User u WHERE u.username = :name", User.class)
                .setParameter("name", name)
                .setMaxResults(1)
                .getResultList()
                .stream()
                .findFirst();
    }

    private boolean hasAdminRegistrationRequest(String name) {
        return !em.createQuery("SELECT r.id FROM AdminRegistrationRequest r WHERE r.name = :name", Long.class)
                .setParameter("name", name)
                .setMaxResults(1)
                .getResultList()
                .isEmpty();
    }

    private boolean hasAdmins() {
        return !em.createQuery("SELECT u.id FROM User u WHERE :role MEMBER OF u.roles", Long.class)
                .setParameter("role", UserRole.ROLE_ADMIN)
                .setMaxResults(1)
                .getResultList()
                .isEmpty();
    }
}

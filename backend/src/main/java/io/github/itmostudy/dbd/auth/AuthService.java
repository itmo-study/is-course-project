package io.github.itmostudy.dbd.auth;

import io.github.itmostudy.dbd.common.exception.AuthenticationException;
import io.github.itmostudy.dbd.common.exception.ResourceConflictException;
import io.github.itmostudy.dbd.user.User;
import io.github.itmostudy.dbd.user.UserRole;
import jakarta.annotation.PostConstruct;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Named;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.persistence.Query;
import jakarta.transaction.Transactional;
import org.mindrot.jbcrypt.BCrypt;

import java.util.Arrays;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Named(value = "authService")
@ApplicationScoped
public class AuthService {
    private static final String SALT = "salt";

    @PersistenceContext
    protected EntityManager em;

    @PostConstruct
    private void init() {
        System.out.println("AuthService initialized");
    }

    @Transactional
    public User authenticate(AuthRequest request) {
        User user = getUserByName(request.getName());
        if (user == null || !BCrypt.checkpw(request.getPassword(), user.getPassword())) {
            throw new AuthenticationException("Invalid username or password");
        }
        return user;
    }

    @Transactional
    public String createUser(User user) {
        // TODO: отсутствует проверочка
/*        User mUser = getUserByName(user.getUsername());
        AdminRegistrationRequest mAdminRegistrationRequest = getAdminRegistrationRequestByName(user.getUsername());

        if (mUser != null || mAdminRegistrationRequest != null) {
            System.out.println("meow1: " + mUser == null ? "null" : mUser.toString());
            System.out.println("meow2: " + mAdminRegistrationRequest == null ? "null" : mAdminRegistrationRequest.toString());
            return "User already exists";
        }*/

        if (getUserByName(user.getUsername()) != null) {
            throw new ResourceConflictException("User already exists");
        }

        // если нет роли админа, то создаем пользователя
        if (!user.getRoles().contains(UserRole.ROLE_ADMIN)) {
            user.setPassword(BCrypt.hashpw(user.getPassword(), BCrypt.gensalt()));
            em.persist(user);
            return "User successfully signed up";
        }

        // если роль админа есть и админы в системе существуют, создаем заявку
        if (!getAdminsList().isEmpty()) {
            if (getAdminRegistrationRequestByName(user.getUsername()) != null) {
                throw new ResourceConflictException("Admin registration already requested");
            }
            em.persist(new AdminRegistrationRequest(
                    user.getUsername(),
                    BCrypt.hashpw(user.getPassword(), BCrypt.gensalt())
            ));
            return "Successfully requested admin rights";
        }

        // если роль админа есть и админов в системе нет, создаем админа
        user.setPassword(BCrypt.hashpw(user.getPassword(), BCrypt.gensalt()));
        em.persist(user);
        return "Admin successfully signed up";
    }

    @Transactional
    public User getUserById(long id) {
        return em.find(User.class, id);
    }

    @Transactional
    public User getUserByName(String name) {
        String jpql = "SELECT o FROM User o WHERE o.username = :name";
        Query query = em.createQuery(jpql, User.class);
        query.setParameter("name", name);
        List<User> users = query.getResultList();
        System.out.println(users.toString());
        if (users.isEmpty()) return null;
        return users.get(0);
    }

    @Transactional
    public AdminRegistrationRequest getAdminRegistrationRequestByName(String name) {
        String jpql = "SELECT o FROM AdminRegistrationRequest o WHERE o.name = :name";
        Query query = em.createQuery(jpql, AdminRegistrationRequest.class);
        query.setParameter("name", name);
        List<AdminRegistrationRequest> users = query.getResultList();
        System.out.println(users.toString());
        if (users.isEmpty()) return null;
        return users.get(0);
    }

    @Transactional
    public List<User> getAdminsList() {
        return em.createQuery(
                        "SELECT u FROM User u WHERE :role MEMBER OF u.roles",
                        User.class
                )
                .setParameter("role", UserRole.ROLE_ADMIN)
                .getResultList();
    }

    public User createUserFromRequest(AuthRequest authRequest) {
        User user = new User();
        user.setUsername(authRequest.getName());
        user.setPassword(authRequest.getPassword());
        user.setRoles(
                new HashSet<UserRole>(Arrays.asList("true".equals(authRequest.getIsAdmin()) ?
                    new UserRole[]{UserRole.ROLE_ADMIN, UserRole.ROLE_USER} :
                    new UserRole[]{UserRole.ROLE_USER})));
        return user;
    }
}

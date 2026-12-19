package io.github.itmostudy.dbd.common.exception;

public final class AuthenticationException extends BusinessException {
    public AuthenticationException(String clientMessage) {
        super(clientMessage);
    }
}

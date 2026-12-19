package io.github.itmostudy.dbd.common.exception;

public final class AccessDeniedException extends BusinessException {
    public AccessDeniedException(String clientMessage) {
        super(clientMessage);
    }
}

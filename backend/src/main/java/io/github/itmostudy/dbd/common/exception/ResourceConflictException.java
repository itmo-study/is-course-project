package io.github.itmostudy.dbd.common.exception;

public final class ResourceConflictException extends BusinessException {
    public ResourceConflictException(String clientMessage) {
        super(clientMessage);
    }
}

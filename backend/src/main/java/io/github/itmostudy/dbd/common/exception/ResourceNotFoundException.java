package io.github.itmostudy.dbd.common.exception;

public final class ResourceNotFoundException extends BusinessException {
    public ResourceNotFoundException(String clientMessage) {
        super(clientMessage);
    }
}

package io.github.itmostudy.dbd.common.exception;

public final class InvalidInputException extends BusinessException {
    public InvalidInputException(String clientMessage) {
        super(clientMessage);
    }
}

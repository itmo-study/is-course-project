package io.github.itmostudy.dbd.common.exception;

import jakarta.ejb.ApplicationException;

@ApplicationException(rollback = true)
public abstract class BusinessException extends RuntimeException {
    protected BusinessException(String clientMessage) {
        super(clientMessage);
    }
}

package com.kvtlp.backend.session.service;

import com.kvtlp.backend.session.dto.SessionDTO;

import java.util.List;

public interface SessionService {

    SessionDTO getSessionById(Long id);

    List<SessionDTO> getSessionsByProgramId(Long programId);

    List<SessionDTO> getAllSessions();

    SessionDTO createSession(SessionDTO sessionDTO);

    void updateSession(Long id, SessionDTO sessionDTO);

    void deleteSession(Long id);

}

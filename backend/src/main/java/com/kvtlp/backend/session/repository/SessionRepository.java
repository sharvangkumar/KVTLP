package com.kvtlp.backend.session.repository;

import com.kvtlp.backend.session.entity.Session;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SessionRepository extends JpaRepository<Session, Long> {

    List<Session> findByProgramId(Long programId);

}

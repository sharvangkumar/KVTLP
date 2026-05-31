package com.kvtlp.backend.program.repository;

import com.kvtlp.backend.program.entity.Program;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProgramRepository extends JpaRepository<Program, Long> {

    List<Program> findByTeacherId(Long teacherId);

}

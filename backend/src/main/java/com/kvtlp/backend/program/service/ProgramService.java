package com.kvtlp.backend.program.service;

import com.kvtlp.backend.program.dto.ProgramDTO;

import java.util.List;

public interface ProgramService {

    ProgramDTO getProgramById(Long id);

    List<ProgramDTO> getAllPrograms();

    List<ProgramDTO> getProgramsByTeacherId(Long teacherId);

    ProgramDTO createProgram(ProgramDTO programDTO);

    void updateProgram(Long id, ProgramDTO programDTO);

    void deleteProgram(Long id);

}

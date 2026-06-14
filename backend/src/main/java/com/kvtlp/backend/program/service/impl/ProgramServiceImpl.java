package com.kvtlp.backend.program.service.impl;

import com.kvtlp.backend.common.exception.ResourceNotFoundException;
import com.kvtlp.backend.program.dto.ProgramDTO;
import com.kvtlp.backend.program.entity.Program;
import com.kvtlp.backend.program.repository.ProgramRepository;
import com.kvtlp.backend.program.service.ProgramService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class ProgramServiceImpl implements ProgramService {

    private final ProgramRepository programRepository;

    public ProgramServiceImpl(ProgramRepository programRepository) {
        this.programRepository = programRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public ProgramDTO getProgramById(Long id) {
        Program program = programRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Program not found with id: " + id));
        return mapToDTO(program);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ProgramDTO> getAllPrograms() {
        return programRepository.findAll().stream()
                .map(this::mapToDTO)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<ProgramDTO> getProgramsByTeacherId(Long teacherId) {
        return programRepository.findByTeacherId(teacherId).stream()
                .map(this::mapToDTO)
                .toList();
    }

    @Override
    public ProgramDTO createProgram(ProgramDTO programDTO) {
        Program program = new Program();
        applyDtoToEntity(programDTO, program);
        Program saved = programRepository.save(program);
        return mapToDTO(saved);
    }

    @Override
    public void updateProgram(Long id, ProgramDTO programDTO) {
        Program program = programRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Program not found with id: " + id));
        applyDtoToEntity(programDTO, program);
        programRepository.save(program);
    }

    @Override
    public void deleteProgram(Long id) {
        Program program = programRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Program not found with id: " + id));
        programRepository.delete(program);
    }

    private void applyDtoToEntity(ProgramDTO programDTO, Program program) {
        program.setTitle(programDTO.getTitle());
        program.setDescription(programDTO.getDescription());
        program.setTeacherId(programDTO.getTeacherId());
        program.setStartDate(programDTO.getStartDate());
        program.setEndDate(programDTO.getEndDate());
    }

    private ProgramDTO mapToDTO(Program program) {
        ProgramDTO dto = new ProgramDTO();
        dto.setId(program.getId());
        dto.setTitle(program.getTitle());
        dto.setDescription(program.getDescription());
        dto.setTeacherId(program.getTeacherId());
        dto.setStartDate(program.getStartDate());
        dto.setEndDate(program.getEndDate());
        dto.setCreatedAt(program.getCreatedAt());
        dto.setUpdatedAt(program.getUpdatedAt());
        return dto;
    }

}

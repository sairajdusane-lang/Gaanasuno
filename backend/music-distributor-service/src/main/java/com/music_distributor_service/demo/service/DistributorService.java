package com.music_distributor_service.demo.service;
import com.music_distributor_service.demo.dto.request.DistributorProfileUpdateRequest;
import com.music_distributor_service.demo.dto.request.DistributorRegistrationRequest;
import com.music_distributor_service.demo.dto.request.DistributorReviewRequest;
import com.music_distributor_service.demo.dto.response.DistributorProfileResponse;
import com.music_distributor_service.demo.dto.response.DistributorRegistrationResponse;
import com.music_distributor_service.demo.dto.response.DistributorReviewResponse;
import com.music_distributor_service.demo.enums.DistributorReviewDecision;
import com.music_distributor_service.demo.enums.DistributorStatus;
import com.music_distributor_service.demo.model.Distributor;
import com.music_distributor_service.demo.repository.DistributorRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class DistributorService {

    private final DistributorRepository distributorRepository;

    public DistributorService(DistributorRepository distributorRepository) {
        this.distributorRepository = distributorRepository;
    }

    @Transactional
    public DistributorRegistrationResponse registerDistributor(
            Long userId,
            DistributorRegistrationRequest request
    ) {

        if (distributorRepository.findByUserId(userId).isPresent()) {
            throw new IllegalArgumentException(
                    "You already have a distributor application or profile."
            );
        }

        if (distributorRepository.existsByContactEmailIgnoreCase(
                request.contactEmail())) {
            throw new IllegalArgumentException(
                    "This business email is already registered."
            );
        }

        if (distributorRepository.existsByContactPhone(
                request.contactPhone())) {
            throw new IllegalArgumentException(
                    "This business phone number is already registered."
            );
        }

        Distributor distributor = new Distributor();

        distributor.setUserId(userId);
        distributor.setDistributorType(request.distributorType());
        distributor.setBusinessName(request.businessName());
        distributor.setContactPersonName(request.contactPersonName());
        distributor.setContactEmail(request.contactEmail());
        distributor.setContactPhone(request.contactPhone());
        distributor.setCountry(request.country());
        distributor.setAddress(request.address());
        distributor.setWebsiteUrl(request.websiteUrl());
        distributor.setStatus(DistributorStatus.PENDING_APPROVAL);

        Distributor savedDistributor =
                distributorRepository.save(distributor);

        return new DistributorRegistrationResponse(
                savedDistributor.getId(),
                savedDistributor.getUserId(),
                savedDistributor.getDistributorType(),
                savedDistributor.getBusinessName(),
                savedDistributor.getContactPersonName(),
                savedDistributor.getContactEmail(),
                savedDistributor.getContactPhone(),
                savedDistributor.getCountry(),
                savedDistributor.getStatus(),
                savedDistributor.getCreatedAt()
        );
    }


    @Transactional(readOnly = true)
    public DistributorProfileResponse getMyProfile(Long userId) {

        Distributor distributor = distributorRepository.findByUserId(userId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Distributor profile not found."
                ));

        return new DistributorProfileResponse(
                distributor.getId(),
                distributor.getUserId(),
                distributor.getDistributorType(),
                distributor.getBusinessName(),
                distributor.getContactPersonName(),
                distributor.getContactEmail(),
                distributor.getContactPhone(),
                distributor.getCountry(),
                distributor.getAddress(),
                distributor.getWebsiteUrl(),
                distributor.getStatus(),
                distributor.getRejectionReason(),
                distributor.getReviewedAt(),
                distributor.getCreatedAt(),
                distributor.getUpdatedAt()
        );
    }


    @Transactional
    public DistributorProfileResponse updateMyProfile(
            Long userId,
            DistributorProfileUpdateRequest request
    ) {

        Distributor distributor = distributorRepository.findByUserId(userId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Distributor profile not found."
                ));

        if (request.contactEmail() != null &&
                !request.contactEmail().equalsIgnoreCase(distributor.getContactEmail()) &&
                distributorRepository.existsByContactEmailIgnoreCase(request.contactEmail())) {
            throw new IllegalArgumentException("This business email is already registered.");
        }

        if (request.contactPhone() != null &&
                !request.contactPhone().equals(distributor.getContactPhone()) &&
                distributorRepository.existsByContactPhone(request.contactPhone())) {
            throw new IllegalArgumentException("This business phone number is already registered.");
        }

        if (request.businessName() != null) {
            distributor.setBusinessName(request.businessName());
        }

        if (request.contactPersonName() != null) {
            distributor.setContactPersonName(request.contactPersonName());
        }

        if (request.contactEmail() != null) {
            distributor.setContactEmail(request.contactEmail());
        }

        if (request.contactPhone() != null) {
            distributor.setContactPhone(request.contactPhone());
        }

        if (request.country() != null) {
            distributor.setCountry(request.country());
        }

        if (request.address() != null) {
            distributor.setAddress(request.address());
        }

        if (request.websiteUrl() != null) {
            distributor.setWebsiteUrl(request.websiteUrl());
        }

        Distributor updatedDistributor = distributorRepository.save(distributor);

        return new DistributorProfileResponse(
                updatedDistributor.getId(),
                updatedDistributor.getUserId(),
                updatedDistributor.getDistributorType(),
                updatedDistributor.getBusinessName(),
                updatedDistributor.getContactPersonName(),
                updatedDistributor.getContactEmail(),
                updatedDistributor.getContactPhone(),
                updatedDistributor.getCountry(),
                updatedDistributor.getAddress(),
                updatedDistributor.getWebsiteUrl(),
                updatedDistributor.getStatus(),
                updatedDistributor.getRejectionReason(),
                updatedDistributor.getReviewedAt(),
                updatedDistributor.getCreatedAt(),
                updatedDistributor.getUpdatedAt()
        );
    }



    @Transactional(readOnly = true)
    public List<DistributorProfileResponse> getAllDistributors() {

        return distributorRepository.findAll()
                .stream()
                .map(distributor -> new DistributorProfileResponse(
                        distributor.getId(),
                        distributor.getUserId(),
                        distributor.getDistributorType(),
                        distributor.getBusinessName(),
                        distributor.getContactPersonName(),
                        distributor.getContactEmail(),
                        distributor.getContactPhone(),
                        distributor.getCountry(),
                        distributor.getAddress(),
                        distributor.getWebsiteUrl(),
                        distributor.getStatus(),
                        distributor.getRejectionReason(),
                        distributor.getReviewedAt(),
                        distributor.getCreatedAt(),
                        distributor.getUpdatedAt()
                ))
                .toList();
    }


    @Transactional
    public DistributorReviewResponse reviewDistributor(
            Long distributorId,
            Long adminUserId,
            DistributorReviewRequest request
    ) {

        Distributor distributor = distributorRepository.findById(distributorId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Distributor application not found."
                ));

        if (distributor.getStatus() != DistributorStatus.PENDING_APPROVAL) {
            throw new IllegalArgumentException(
                    "Only pending distributor applications can be reviewed."
            );
        }

        if (request.decision() == DistributorReviewDecision.REJECT &&
                (request.rejectionReason() == null ||
                        request.rejectionReason().isBlank())) {
            throw new IllegalArgumentException(
                    "Rejection reason is required."
            );
        }

        if (request.decision() == DistributorReviewDecision.APPROVE) {
            distributor.setStatus(DistributorStatus.APPROVED);
            distributor.setRejectionReason(null);
        } else {
            distributor.setStatus(DistributorStatus.REJECTED);
            distributor.setRejectionReason(request.rejectionReason());
        }

        distributor.setReviewedByUserId(adminUserId);
        distributor.setReviewedAt(LocalDateTime.now());

        Distributor savedDistributor = distributorRepository.save(distributor);

        return new DistributorReviewResponse(
                savedDistributor.getId(),
                savedDistributor.getStatus(),
                savedDistributor.getRejectionReason(),
                savedDistributor.getReviewedAt(),
                "Distributor application " +
                        savedDistributor.getStatus().name().toLowerCase() +
                        " successfully."
        );
    }

}


package com.music_distributor_service.demo.service;
import com.music_distributor_service.demo.dto.request.*;
import com.music_distributor_service.demo.dto.response.*;
import com.music_distributor_service.demo.enums.AlbumSubmissionStatus;
import com.music_distributor_service.demo.enums.DistributorReviewDecision;
import com.music_distributor_service.demo.enums.DistributorStatus;
import com.music_distributor_service.demo.enums.TrackArtistCreditRole;
import com.music_distributor_service.demo.model.AlbumSubmission;
import com.music_distributor_service.demo.model.AlbumSubmissionTrack;
import com.music_distributor_service.demo.model.AlbumSubmissionTrackArtistCredit;
import com.music_distributor_service.demo.model.Distributor;
import com.music_distributor_service.demo.repository.AlbumSubmissionRepository;
import com.music_distributor_service.demo.repository.DistributorRepository;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Service
public class AlbumSubmissionService {

    private final AlbumSubmissionRepository albumSubmissionRepository;
    private final DistributorRepository distributorRepository;
    private final MusicCatalogClient musicCatalogClient;
    private final AlbumPublishingCheckpointService checkpointService;
    private final MusicMediaClient musicMediaClient;
    private final MusicIngestionClient musicIngestionClient;

    private static final Logger log =
            LoggerFactory.getLogger(AlbumSubmissionService.class);

    public AlbumSubmissionService(
            AlbumSubmissionRepository albumSubmissionRepository,
            DistributorRepository distributorRepository,
            MusicCatalogClient musicCatalogClient,
            AlbumPublishingCheckpointService checkpointService,
            MusicMediaClient musicMediaClient, MusicIngestionClient musicIngestionClient
    ) {
        this.albumSubmissionRepository = albumSubmissionRepository;
        this.distributorRepository = distributorRepository;
        this.musicCatalogClient = musicCatalogClient;
        this.checkpointService = checkpointService;
        this.musicMediaClient = musicMediaClient;
        this.musicIngestionClient = musicIngestionClient;
    }

    private void validateArtistCredits(AlbumSubmission submission) {

        if (submission.getTracks() == null || submission.getTracks().isEmpty()) {
            throw new IllegalArgumentException(
                    "An album must contain at least one track."
            );
        }

        for (AlbumSubmissionTrack track : submission.getTracks()) {

            if (track.getArtistCredits() == null
                    || track.getArtistCredits().isEmpty()) {
                throw new IllegalArgumentException(
                        "Track '" + track.getTitle()
                                + "' must have at least one artist credit."
                );
            }

            boolean hasUnresolvedCredits = track.getArtistCredits()
                    .stream()
                    .anyMatch(credit -> credit.getCatalogPersonId() == null);

            if (hasUnresolvedCredits) {
                throw new IllegalArgumentException(
                        "Resolve all artist credits for track '"
                                + track.getTitle() + "' before proceeding."
                );
            }
        }
    }

    @Transactional
    public AlbumSubmissionResponse submitAlbum(Long userId, CreateAlbumSubmissionRequest request) {

        Distributor distributor = distributorRepository.findByUserId(userId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Distributor profile not found."
                ));

        if (distributor.getStatus() != DistributorStatus.APPROVED) {
            throw new IllegalArgumentException(
                    "Only approved distributors can submit albums."
            );
        }

        if (request.tracks() == null || request.tracks().isEmpty()) {
            throw new IllegalArgumentException(
                    "An album must contain at least one track."
            );
        }

        for (TrackSubmissionRequest track : request.tracks()) {
            if (track.artistCredits() == null || track.artistCredits().isEmpty()) {
                throw new IllegalArgumentException(
                        "Track '" + track.title()
                                + "' must have at least one artist credit."
                );
            }
        }

        AlbumSubmission submission = new AlbumSubmission();

        submission.setDistributor(distributor);
        submission.setTitle(request.album().title());
        submission.setDescription(request.album().description());
        submission.setCoverImageUrl(request.album().coverImageUrl());
        submission.setReleaseDate(request.album().releaseDate());
        submission.setLanguage(request.album().language());
        submission.setGenre(request.album().genre());
        submission.setStatus(AlbumSubmissionStatus.PENDING_REVIEW);

        for (TrackSubmissionRequest trackRequest : request.tracks()) {

            AlbumSubmissionTrack track = new AlbumSubmissionTrack();

            track.setAlbumSubmission(submission);
            track.setTitle(trackRequest.title());
            track.setTrackNumber(trackRequest.trackNumber());
            track.setDurationSeconds(trackRequest.durationSeconds());
            track.setIsrc(trackRequest.isrc());
            track.setCoverImageUrl(trackRequest.coverImageUrl());

            if (trackRequest.artistCredits() != null) {

                for (TrackArtistCreditRequest creditRequest : trackRequest.artistCredits()) {

                    AlbumSubmissionTrackArtistCredit credit =
                            new AlbumSubmissionTrackArtistCredit();

                    credit.setTrack(track);
                    credit.setArtistName(creditRequest.artistName());
                    credit.setRole(creditRequest.role());

                    track.getArtistCredits().add(credit);
                }
            }

            submission.getTracks().add(track);
        }

        AlbumSubmission savedSubmission =
                albumSubmissionRepository.save(submission);

        return new AlbumSubmissionResponse(
                savedSubmission.getId(),
                distributor.getId(),
                savedSubmission.getTitle(),
                savedSubmission.getStatus(),
                savedSubmission.getTracks().size(),
                savedSubmission.getCreatedAt(),
                savedSubmission.getTracks().stream()
                        .map(track -> new AlbumSubmissionTrackResponse(
                                track.getId(),
                                track.getTitle(),
                                track.getTrackNumber()
                        ))
                        .toList()
        );
    }

    @Transactional(readOnly = true)
    public List<AlbumSubmissionResponse> getMySubmissions(Long userId) {

        Distributor distributor = distributorRepository.findByUserId(userId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Distributor profile not found."
                ));

        return albumSubmissionRepository
                .findAllByDistributor_UserIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(submission -> new AlbumSubmissionResponse(
                        submission.getId(),
                        distributor.getId(),
                        submission.getTitle(),
                        submission.getStatus(),
                        submission.getTracks().size(),
                        submission.getCreatedAt(),
                        submission.getTracks().stream()
                                .map(track -> new AlbumSubmissionTrackResponse(
                                        track.getId(),
                                        track.getTitle(),
                                        track.getTrackNumber()
                                ))
                                .toList()
                ))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<AlbumSubmissionResponse> getAllSubmissions() {

        return albumSubmissionRepository
                .findAllByOrderByCreatedAtDesc()
                .stream()
                .map(submission -> new AlbumSubmissionResponse(
                        submission.getId(),
                        submission.getDistributor().getId(),
                        submission.getTitle(),
                        submission.getStatus(),
                        submission.getTracks().size(),
                        submission.getCreatedAt(),
                        submission.getTracks().stream()
                                .map(track -> new AlbumSubmissionTrackResponse(
                                        track.getId(),
                                        track.getTitle(),
                                        track.getTrackNumber()
                                ))
                                .toList()
                ))
                .toList();
    }


    @Transactional(readOnly = true)
    public AlbumSubmissionDetailResponse getSubmissionDetails(Long submissionId) {

        AlbumSubmission submission = albumSubmissionRepository.findById(submissionId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Album submission not found."
                ));

        return mapToSubmissionDetailResponse(submission);
    }

    @Transactional(readOnly = true)
    public AlbumSubmissionDetailResponse getMySubmissionDetails(
            Long userId,
            Long submissionId
    ) {
        AlbumSubmission submission =
                getOwnedSubmissionForEditing(userId, submissionId);

        return mapToSubmissionDetailResponse(submission);
    }

    private AlbumSubmissionDetailResponse mapToSubmissionDetailResponse(
            AlbumSubmission submission
    ) {
        return new AlbumSubmissionDetailResponse(
                submission.getId(),
                submission.getDistributor().getId(),
                submission.getDistributor().getBusinessName(),
                submission.getDistributor().getContactEmail(),

                submission.getTitle(),
                submission.getDescription(),
                submission.getCoverImageUrl(),
                submission.getReleaseDate(),
                submission.getLanguage(),
                submission.getGenre(),

                submission.getStatus(),
                submission.getRejectionReason(),
                submission.getReviewedByUserId(),
                submission.getReviewedAt(),

                submission.getTracks().stream()
                        .sorted(java.util.Comparator.comparing(
                                AlbumSubmissionTrack::getTrackNumber
                        ))
                        .map(track -> new AlbumSubmissionTrackDetailResponse(
                                track.getId(),
                                track.getTitle(),
                                track.getTrackNumber(),
                                track.getDurationSeconds(),
                                track.getIsrc(),
                                track.getCoverImageUrl(),
                                track.getArtistCredits().stream()
                                        .map(credit -> new TrackArtistCreditDetailResponse(
                                                credit.getId(),
                                                credit.getArtistName(),
                                                credit.getRole(),
                                                credit.getCatalogPersonId(),
                                                credit.getCatalogPersonId() != null
                                        ))
                                        .toList()
                        ))
                        .toList(),

                submission.getCreatedAt(),
                submission.getUpdatedAt(),
                submission.getCatalogAlbumId(),
                submission.getPublishedAt()
        );
    }


    @Transactional
    public AlbumSubmissionReviewResponse reviewSubmission(
            Long submissionId,
            Long adminUserId,
            AlbumSubmissionReviewRequest request
    ) {

        AlbumSubmission submission = albumSubmissionRepository.findById(submissionId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Album submission not found."
                ));

        if (submission.getStatus() != AlbumSubmissionStatus.PENDING_REVIEW) {
            throw new IllegalArgumentException(
                    "This album submission has already been reviewed."
            );
        }

        if (request.decision() == DistributorReviewDecision.REJECT
                && (request.rejectionReason() == null
                || request.rejectionReason().isBlank())) {
            throw new IllegalArgumentException(
                    "Rejection reason is required."
            );
        }

        if (request.decision() == DistributorReviewDecision.APPROVE) {

            // Attempt automatic artist resolution.
            automaticallyResolveArtistCredits(submission);

            // Save successful resolutions without approving prematurely.
            if (hasUnresolvedArtistCredits(submission)) {
                return new AlbumSubmissionReviewResponse(
                        submission.getId(),
                        submission.getStatus(),
                        submission.getRejectionReason(),
                        submission.getReviewedAt(),
                        "Some artist credits could not be resolved automatically. "
                                + "Please resolve the remaining credits manually before approving."
                );
            }

            // All credits are resolved. Continue with normal validation.
            validateArtistCredits(submission);

            submission.setStatus(AlbumSubmissionStatus.APPROVED);
            submission.setRejectionReason(null);

        } else {
            submission.setStatus(AlbumSubmissionStatus.REJECTED);
            submission.setRejectionReason(request.rejectionReason());
        }

        submission.setReviewedByUserId(adminUserId);
        submission.setReviewedAt(LocalDateTime.now());

        if (request.decision() == DistributorReviewDecision.APPROVE) {

            TransactionSynchronizationManager.registerSynchronization(
                    new TransactionSynchronization() {
                        @Override
                        public void afterCommit() {
                            try {
                                publishApprovedSubmission(submissionId);

                                log.info(
                                        "Album submission {} automatically published.",
                                        submissionId
                                );

                            } catch (Exception ex) {
                                log.error(
                                        "Album submission {} was approved but automatic publishing failed. "
                                                + "It can be published manually later.",
                                        submissionId,
                                        ex
                                );
                            }
                        }
                    }
            );
        }

        return new AlbumSubmissionReviewResponse(
                submission.getId(),
                submission.getStatus(),
                submission.getRejectionReason(),
                submission.getReviewedAt(),
                request.decision() == DistributorReviewDecision.APPROVE
                        ? "Album submission approved successfully."
                        : "Album submission rejected successfully."
        );
    }


    private boolean hasUnresolvedArtistCredits(AlbumSubmission submission) {

        if (submission.getTracks() == null) {
            return false;
        }

        for (AlbumSubmissionTrack track : submission.getTracks()) {

            if (track.getArtistCredits() == null) {
                continue;
            }

            boolean unresolved = track.getArtistCredits()
                    .stream()
                    .anyMatch(credit -> credit.getCatalogPersonId() == null);

            if (unresolved) {
                return true;
            }
        }

        return false;
    }


    @Transactional
    public TrackArtistCreditDetailResponse resolveArtistCredit(
            Long submissionId,
            Long trackId,
            Long creditId,
            ResolveArtistCreditRequest request
    ) {

        AlbumSubmission submission = albumSubmissionRepository.findById(submissionId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Album submission not found."
                ));

        if (submission.getStatus() != AlbumSubmissionStatus.PENDING_REVIEW) {
            throw new IllegalArgumentException(
                    "Artist credits can only be resolved for pending submissions."
            );
        }

        AlbumSubmissionTrack track = submission.getTracks().stream()
                .filter(t -> t.getId().equals(trackId))
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException(
                        "Track not found in this submission."
                ));

        AlbumSubmissionTrackArtistCredit credit = track.getArtistCredits().stream()
                .filter(c -> c.getId().equals(creditId))
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException(
                        "Artist credit not found in this track."
                ));

        PersonResponse person = musicCatalogClient.getPerson(
                request.catalogPersonId()
        );

        if (person == null) {
            throw new IllegalArgumentException(
                    "Music Catalog person could not be verified."
            );
        }

        credit.setCatalogPersonId(person.id());

        return new TrackArtistCreditDetailResponse(
                credit.getId(),
                credit.getArtistName(),
                credit.getRole(),
                credit.getCatalogPersonId(),
                true
        );
    }

    public AlbumPublishingResponse publishApprovedSubmission(Long submissionId) {

        AlbumSubmission submission = albumSubmissionRepository
                .findWithTracksById(submissionId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Album submission not found."
                ));

        if (submission.getStatus() != AlbumSubmissionStatus.APPROVED) {
            throw new IllegalArgumentException(
                    "Only approved album submissions can be published."
            );
        }

        if (submission.getPublishedAt() != null) {
            throw new IllegalArgumentException(
                    "This album submission has already been published."
            );
        }

        validateArtistCredits(submission);

        // Step 1: Create or reuse the Catalog album.
        Long catalogAlbumId = submission.getCatalogAlbumId();

        if (catalogAlbumId == null) {

            CatalogAlbumResponse albumResponse = musicCatalogClient.createAlbum(
                    new CatalogAlbumRequest(
                            submission.getTitle(),
                            submission.getDescription(),
                            submission.getCoverImageUrl(),
                            submission.getReleaseDate(),
                            submission.getLanguage(),
                            submission.getGenre()
                    )
            );

            catalogAlbumId = albumResponse.id();

            checkpointService.saveAlbumId(submissionId, catalogAlbumId);
        }

        // Step 2: Create songs and link them to the album.
        List<PublishedTrackResponse> publishedTracks =
                new java.util.ArrayList<>();

        List<AlbumSubmissionTrack> tracks = submission.getTracks().stream()
                .sorted(java.util.Comparator.comparing(
                        AlbumSubmissionTrack::getTrackNumber
                ))
                .toList();

        for (AlbumSubmissionTrack track : tracks) {

            Long catalogSongId = track.getCatalogSongId();

            // Create or reuse the Catalog song.
            if (catalogSongId == null) {

                List<CatalogSongCreditRequest> credits =
                        track.getArtistCredits().stream()
                                .map(credit -> new CatalogSongCreditRequest(
                                        credit.getCatalogPersonId(),
                                        TrackArtistCreditRole.valueOf(
                                                credit.getRole().name()
                                        )
                                ))
                                .toList();

                Integer durationSeconds = track.getDurationSeconds() == null
                        ? null
                        : Math.toIntExact(track.getDurationSeconds());

                CatalogSongResponse songResponse =
                        musicCatalogClient.createSong(
                                new CatalogSongRequest(
                                        track.getTitle(),
                                        null,
                                        durationSeconds,
                                        submission.getReleaseDate(),
                                        submission.getLanguage(),
                                        submission.getGenre(),
                                        track.getCoverImageUrl(),
                                        credits
                                )
                        );

                catalogSongId = songResponse.id();

                checkpointService.saveTrackSongId(
                        submissionId,
                        track.getId(),
                        catalogSongId
                );
            }

            // Link the staged MP3 to the published Catalog song.
            musicMediaClient.linkStagedAudio(
                    new LinkStagedAudioRequest(
                            submissionId,
                            track.getId(),
                            catalogSongId
                    )
            );

            // Create or reuse the album-track relationship.
            Long catalogAlbumTrackId = track.getCatalogAlbumTrackId();

            if (catalogAlbumTrackId == null) {

                CatalogAlbumTrackResponse albumTrackResponse =
                        musicCatalogClient.addAlbumTrack(
                                catalogAlbumId,
                                new CatalogAlbumTrackRequest(
                                        catalogSongId,
                                        track.getTrackNumber()
                                )
                        );

                catalogAlbumTrackId = albumTrackResponse.id();

                checkpointService.saveAlbumTrackId(
                        submissionId,
                        track.getId(),
                        catalogAlbumTrackId
                );
            }

            publishedTracks.add(new PublishedTrackResponse(
                    track.getId(),
                    catalogSongId,
                    track.getTitle(),
                    track.getTrackNumber()
            ));
        }

        // Step 3: Mark the submission as published.
        checkpointService.markPublished(submissionId);

        LocalDateTime publishedAt = LocalDateTime.now();

        return new AlbumPublishingResponse(
                submissionId,
                catalogAlbumId,
                submission.getTitle(),
                "PUBLISHED",
                publishedTracks,
                publishedAt,
                "Album successfully published to Music Catalog."
        );
    }


    @Transactional
    public void uploadTrackAudio(
            Long userId,
            Long submissionId,
            Long trackId,
            MultipartFile file
    ) throws IOException {

        AlbumSubmission submission =
                getOwnedSubmissionForEditing(userId, submissionId);

        AlbumSubmissionTrack track = submission.getTracks().stream()
                .filter(t -> t.getId().equals(trackId))
                .findFirst()
                .orElseThrow(() ->
                        new IllegalArgumentException("Track not found"));

        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Audio file is required");
        }

        if (file.getSize() > 50L * 1024 * 1024) {
            throw new IllegalArgumentException("Audio file cannot exceed 50MB");
        }

        String originalFilename = file.getOriginalFilename();
        if (!"audio/mpeg".equalsIgnoreCase(file.getContentType())
                && (originalFilename == null || !originalFilename.toLowerCase().endsWith(".mp3"))) {
            throw new IllegalArgumentException("Only MP3 files are allowed");
        }

        // Published album: replace existing Catalog song audio
        if (submission.getPublishedAt() != null) {

            if (track.getCatalogSongId() == null) {
                throw new IllegalStateException(
                        "Published track is missing its Catalog song ID");
            }

            musicMediaClient.replaceSongAudio(
                    track.getCatalogSongId(),
                    file,
                    null
            );

            return;
        }

        // Pending submission: retain existing staged upload workflow
        if (submission.getStatus() != AlbumSubmissionStatus.PENDING_REVIEW) {
            throw new IllegalStateException(
                    "Audio can only be uploaded for pending or published albums");
        }

        musicMediaClient.uploadStagedAudio(
                submissionId,
                trackId,
                file,
                null
        );
    }

    private void automaticallyResolveArtistCredits(AlbumSubmission submission) {

        for (AlbumSubmissionTrack track : submission.getTracks()) {

            for (AlbumSubmissionTrackArtistCredit credit : track.getArtistCredits()) {

                // Skip credits that are already resolved manually or automatically.
                if (credit.getCatalogPersonId() != null) {
                    continue;
                }

                String artistName = credit.getArtistName().trim();

                // First search Music Catalog.
                List<PersonResponse> catalogMatches =
                        musicCatalogClient.searchPeople(artistName);

                List<PersonResponse> exactCatalogMatches = catalogMatches.stream()
                        .filter(person -> person.name() != null)
                        .filter(person -> person.name().trim()
                                .equalsIgnoreCase(artistName))
                        .toList();

                System.out.println("Artist being resolved: " + artistName);
                System.out.println("Catalog matches: " + catalogMatches);
                System.out.println("Exact matches: " + exactCatalogMatches);

                if (exactCatalogMatches.size() == 1) {
                    credit.setCatalogPersonId(exactCatalogMatches.get(0).id());
                    System.out.println(
                            "Resolved artist: " + artistName
                                    + " -> Catalog Person ID: " + credit.getCatalogPersonId()
                    );
                    continue;
                }

                // Multiple exact Catalog matches require manual review.
                if (exactCatalogMatches.size() > 1) {
                    continue;
                }

                // No exact Catalog match: search MusicBrainz.
                List<ExternalArtistResponse> musicBrainzMatches =
                        musicIngestionClient.searchArtists(artistName);

                List<ExternalArtistResponse> exactMusicBrainzMatches =
                        musicBrainzMatches.stream()
                                .filter(artist -> artist.name() != null)
                                .filter(artist -> artist.musicBrainzId() != null)
                                .filter(artist -> artist.name().trim()
                                        .equalsIgnoreCase(artistName))
                                .toList();

                // Only automatically resolve an unambiguous exact match.
                if (exactMusicBrainzMatches.size() == 1) {

                    ExternalArtistResponse artist = exactMusicBrainzMatches.get(0);

                    PersonResponse person =
                            musicCatalogClient.createOrGetMusicBrainzPerson(
                                    artist.musicBrainzId(),
                                    artist.name()
                            );

                    credit.setCatalogPersonId(person.id());
                    System.out.println(
                            "Resolved artist: " + artistName
                                    + " -> Catalog Person ID: " + credit.getCatalogPersonId()
                    );
                }
            }
        }
    }


    private AlbumSubmission getOwnedSubmissionForEditing(Long userId, Long submissionId) {

        Distributor distributor = distributorRepository.findByUserId(userId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Distributor profile not found"));

        AlbumSubmission submission = albumSubmissionRepository
                .findWithTracksAndCreditsById(submissionId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Album submission not found"));

        if (!submission.getDistributor().getId().equals(distributor.getId())) {
            throw new IllegalArgumentException(
                    "You are not authorized to edit this album");
        }

        if (submission.getStatus() == AlbumSubmissionStatus.APPROVED
                && submission.getPublishedAt() == null) {
            throw new IllegalStateException(
                    "Approved album cannot be edited until publishing is complete");
        }

        return submission;
    }




    @Transactional
    public AlbumSubmissionDetailResponse updateAlbumSubmission(
            Long userId,
            Long submissionId,
            UpdateAlbumSubmissionRequest request) {

        AlbumSubmission submission =
                getOwnedSubmissionForEditing(userId, submissionId);

        submission.setTitle(request.title());
        submission.setDescription(request.description());
        submission.setCoverImageUrl(request.coverImageUrl());
        submission.setReleaseDate(request.releaseDate());
        submission.setLanguage(request.language());
        submission.setGenre(request.genre());

        AlbumSubmission saved = albumSubmissionRepository.save(submission);

        // Synchronize the published album in Music Catalog.
        if (saved.getPublishedAt() != null && saved.getCatalogAlbumId() != null) {

            CatalogAlbumRequest catalogRequest = new CatalogAlbumRequest(
                    saved.getTitle(),
                    saved.getDescription(),
                    saved.getCoverImageUrl(),
                    saved.getReleaseDate(),
                    saved.getLanguage(),
                    saved.getGenre()
            );

            musicCatalogClient.updateAlbum(
                    saved.getCatalogAlbumId(),
                    catalogRequest
            );
        }

        return getSubmissionDetails(saved.getId());
    }



    @Transactional
    public AlbumSubmissionDetailResponse updateSubmissionTrack(
            Long userId,
            Long submissionId,
            Long trackId,
            UpdateSubmissionTrackRequest request) {

        AlbumSubmission submission =
                getOwnedSubmissionForEditing(userId, submissionId);

        AlbumSubmissionTrack track = submission.getTracks()
                .stream()
                .filter(t -> t.getId().equals(trackId))
                .findFirst()
                .orElseThrow(() ->
                        new IllegalArgumentException("Track not found in this album"));

        boolean duplicateTrackNumber = submission.getTracks()
                .stream()
                .anyMatch(t -> !t.getId().equals(trackId)
                        && t.getTrackNumber().equals(request.trackNumber()));

        if (duplicateTrackNumber) {
            throw new IllegalArgumentException(
                    "This track number is already assigned");
        }

        track.setTitle(request.title());
        track.setTrackNumber(request.trackNumber());
        track.setDurationSeconds(
                request.durationSeconds() != null
                        ? Long.valueOf(request.durationSeconds())
                        : null
        );
        track.setIsrc(request.isrc());
        track.setCoverImageUrl(request.coverImageUrl());

        if (submission.getPublishedAt() != null) {

            if (track.getCatalogSongId() == null) {
                throw new IllegalStateException(
                        "Published track is missing its Catalog song ID"
                );
            }

            List<CatalogSongCreditRequest> credits =
                    track.getArtistCredits().stream()
                            .map(credit -> new CatalogSongCreditRequest(
                                    credit.getCatalogPersonId(),
                                    credit.getRole()
                            ))
                            .toList();

            CatalogSongRequest catalogRequest = new CatalogSongRequest(
                    track.getTitle(),
                    null,
                    track.getDurationSeconds() != null
                            ? Math.toIntExact(track.getDurationSeconds())
                            : null,
                    submission.getReleaseDate(),
                    submission.getLanguage(),
                    submission.getGenre(),
                    track.getCoverImageUrl(),
                    credits
            );

            musicCatalogClient.updateSong(
                    track.getCatalogSongId(),
                    catalogRequest
            );
        }

        albumSubmissionRepository.save(submission);

        return getSubmissionDetails(submissionId);
    }



    @Transactional
    public AlbumSubmissionDetailResponse addSubmissionTrack(
            Long userId,
            Long submissionId,
            AddSubmissionTrackRequest request) {

        AlbumSubmission submission =
                getOwnedSubmissionForEditing(userId, submissionId);

        boolean published = submission.getPublishedAt() != null;

        boolean duplicateTrackNumber = submission.getTracks()
                .stream()
                .anyMatch(t -> t.getTrackNumber().equals(request.trackNumber()));

        if (duplicateTrackNumber) {
            throw new IllegalArgumentException(
                    "This track number is already assigned");
        }

        AlbumSubmissionTrack track = new AlbumSubmissionTrack();
        track.setAlbumSubmission(submission);
        track.setTitle(request.title());
        track.setTrackNumber(request.trackNumber());
        track.setDurationSeconds(
                request.durationSeconds() != null
                        ? Long.valueOf(request.durationSeconds())
                        : null
        );
        track.setIsrc(request.isrc());
        track.setCoverImageUrl(request.coverImageUrl());

        submission.getTracks().add(track);

        // Save first to generate the Distributor track ID.
        albumSubmissionRepository.saveAndFlush(submission);

        // For published albums, immediately create and link the Catalog song.
        if (published) {

            if (submission.getCatalogAlbumId() == null) {
                throw new IllegalStateException(
                        "Published album is missing its Catalog album ID");
            }

            CatalogSongResponse songResponse =
                    musicCatalogClient.createSong(
                            new CatalogSongRequest(
                                    track.getTitle(),
                                    null,
                                    track.getDurationSeconds() == null
                                            ? null
                                            : Math.toIntExact(track.getDurationSeconds()),
                                    submission.getReleaseDate(),
                                    submission.getLanguage(),
                                    submission.getGenre(),
                                    track.getCoverImageUrl(),
                                    List.of()
                            )
                    );

            Long catalogSongId = songResponse.id();
            track.setCatalogSongId(catalogSongId);

            CatalogAlbumTrackResponse albumTrackResponse =
                    musicCatalogClient.addAlbumTrack(
                            submission.getCatalogAlbumId(),
                            new CatalogAlbumTrackRequest(
                                    catalogSongId,
                                    track.getTrackNumber()
                            )
                    );

            track.setCatalogAlbumTrackId(albumTrackResponse.id());

            albumSubmissionRepository.save(submission);
        }

        return getSubmissionDetails(submissionId);
    }




    @Transactional
    public AlbumSubmissionDetailResponse removeSubmissionTrack(
            Long userId, Long submissionId, Long trackId) {

        AlbumSubmission submission =
                getOwnedSubmissionForEditing(userId, submissionId);

        AlbumSubmissionTrack track = submission.getTracks().stream()
                .filter(t -> t.getId().equals(trackId))
                .findFirst()
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Track not found in this album"));

        if (submission.getTracks().size() <= 1) {
            throw new IllegalStateException(
                    "An album must contain at least one track");
        }

        // Remove the Catalog album-track relationship for published albums.
        if (submission.getPublishedAt() != null) {

            if (submission.getCatalogAlbumId() == null
                    || track.getCatalogAlbumTrackId() == null) {
                throw new IllegalStateException(
                        "Published album track is missing its Catalog IDs");
            }

            musicCatalogClient.removeAlbumTrack(
                    submission.getCatalogAlbumId(),
                    track.getCatalogAlbumTrackId()
            );
        }

        submission.getTracks().remove(track);
        albumSubmissionRepository.save(submission);

        return getSubmissionDetails(submissionId);
    }


    @Transactional
    public void deleteAlbumSubmission(Long userId, Long submissionId) {

        AlbumSubmission submission =
                getOwnedSubmissionForEditing(userId, submissionId);

        if (submission.getPublishedAt() != null) {
            throw new IllegalStateException(
                    "Published albums cannot be deleted from submissions");
        }

        albumSubmissionRepository.delete(submission);
    }


    @Transactional
    public AddSubmissionArtistCreditResponse addSubmissionArtistCredit(
            Long userId,
            Long submissionId,
            Long trackId,
            AddSubmissionArtistCreditRequest request) {

        AlbumSubmission submission =
                getOwnedSubmissionForEditing(userId, submissionId);

        AlbumSubmissionTrack track = submission.getTracks().stream()
                .filter(t -> t.getId().equals(trackId))
                .findFirst()
                .orElseThrow(() ->
                        new IllegalArgumentException("Track not found"));

        String artistName = request.artistName().trim();

        AlbumSubmissionTrackArtistCredit credit =
                new AlbumSubmissionTrackArtistCredit();

        credit.setTrack(track);
        credit.setArtistName(artistName);
        credit.setRole(request.role());

        boolean resolved = false;
        boolean ambiguous = false;

        // 1. Search Music Catalog first.
        List<PersonResponse> catalogMatches =
                musicCatalogClient.searchPeople(artistName);

        List<PersonResponse> exactCatalogMatches =
                catalogMatches.stream()
                        .filter(person -> person.name() != null)
                        .filter(person -> person.name().trim()
                                .equalsIgnoreCase(artistName))
                        .toList();

        if (exactCatalogMatches.size() == 1) {

            credit.setCatalogPersonId(exactCatalogMatches.get(0).id());
            resolved = true;

        } else if (exactCatalogMatches.size() > 1) {

            ambiguous = true;

        } else {

            // 2. Search MusicBrainz only if Catalog has no exact match.
            List<ExternalArtistResponse> externalMatches =
                    musicIngestionClient.searchArtists(artistName);

            List<ExternalArtistResponse> exactExternalMatches =
                    externalMatches.stream()
                            .filter(person -> person.name() != null)
                            .filter(person -> person.name().trim()
                                    .equalsIgnoreCase(artistName))
                            .filter(person -> person.musicBrainzId() != null
                                    && !person.musicBrainzId().isBlank())
                            .toList();

            if (exactExternalMatches.size() == 1) {

                ExternalArtistResponse match =
                        exactExternalMatches.get(0);

                PersonResponse created =
                        musicCatalogClient.createOrGetMusicBrainzPerson(
                                match.musicBrainzId(),
                                match.name()
                        );

                credit.setCatalogPersonId(created.id());
                resolved = true;

            } else if (exactExternalMatches.size() > 1) {

                ambiguous = true;
            }
        }

        if (submission.getPublishedAt() != null && resolved) {

            if (track.getCatalogSongId() == null
                    || credit.getCatalogPersonId() == null) {
                throw new IllegalStateException(
                        "Published track or artist is missing its Catalog ID");
            }

            List<CatalogSongCreditResponse> existingCredits =
                    musicCatalogClient.getSongCredits(track.getCatalogSongId());

            boolean alreadyExists = existingCredits.stream()
                    .anyMatch(c ->
                            c.personId().equals(credit.getCatalogPersonId())
                                    && c.role().name().equals(credit.getRole().name()));

            if (!alreadyExists) {
                musicCatalogClient.addSongCredit(
                        track.getCatalogSongId(),
                        credit.getCatalogPersonId(),
                        credit.getRole()
                );
            }
        }

        track.getArtistCredits().add(credit);
        albumSubmissionRepository.save(submission);

        return new AddSubmissionArtistCreditResponse(
                getSubmissionDetails(submissionId),
                resolved,
                !resolved,
                ambiguous
                        ? "Multiple exact artist matches found. Manual resolution required."
                        : resolved
                        ? "Artist matched successfully."
                        : "Artist not found. Manual creation required."
        );
    }



    @Transactional
    public AlbumSubmissionDetailResponse removeSubmissionArtistCredit(
            Long userId,
            Long submissionId,
            Long trackId,
            Long creditId) {

        AlbumSubmission submission =
                getOwnedSubmissionForEditing(userId, submissionId);

        AlbumSubmissionTrack track = submission.getTracks().stream()
                .filter(t -> t.getId().equals(trackId))
                .findFirst()
                .orElseThrow(() ->
                        new IllegalArgumentException("Track not found"));

        AlbumSubmissionTrackArtistCredit credit =
                track.getArtistCredits().stream()
                        .filter(c -> c.getId().equals(creditId))
                        .findFirst()
                        .orElseThrow(() ->
                                new IllegalArgumentException("Artist credit not found"));

        // Keep at least one resolved artist credit on the track.
        // Unresolved credits can always be discarded, including the last one.
        if (track.getArtistCredits().size() <= 1
                && credit.getCatalogPersonId() != null) {
            throw new IllegalStateException(
                    "A track must have at least one artist credit");
        }

        // Only remove from Catalog if this artist was actually linked there.
        if (submission.getPublishedAt() != null
                && credit.getCatalogPersonId() != null) {

            if (track.getCatalogSongId() == null) {
                throw new IllegalStateException(
                        "Published track is missing its Catalog song ID");
            }

            List<CatalogSongCreditResponse> catalogCredits =
                    musicCatalogClient.getSongCredits(track.getCatalogSongId());

            CatalogSongCreditResponse catalogCredit = catalogCredits.stream()
                    .filter(c -> c.personId().equals(credit.getCatalogPersonId()))
                    .filter(c -> c.role().name().equals(credit.getRole().name()))
                    .findFirst()
                    .orElseThrow(() -> new IllegalStateException(
                            "Matching Catalog artist credit not found"));

            musicCatalogClient.removeSongCredit(
                    track.getCatalogSongId(),
                    catalogCredit.id()
            );
        }

        track.getArtistCredits().remove(credit);
        albumSubmissionRepository.save(submission);

        return getSubmissionDetails(submissionId);
    }



    @Transactional
    public AlbumSubmissionDetailResponse updateSubmissionArtistCredit(
            Long userId,
            Long submissionId,
            Long trackId,
            Long creditId,
            UpdateSubmissionArtistCreditRequest request) {

        AlbumSubmission submission =
                getOwnedSubmissionForEditing(userId, submissionId);

        AlbumSubmissionTrack track = submission.getTracks().stream()
                .filter(t -> t.getId().equals(trackId))
                .findFirst()
                .orElseThrow(() ->
                        new IllegalArgumentException("Track not found"));

        AlbumSubmissionTrackArtistCredit credit =
                track.getArtistCredits().stream()
                        .filter(c -> c.getId().equals(creditId))
                        .findFirst()
                        .orElseThrow(() ->
                                new IllegalArgumentException("Artist credit not found"));

        if (submission.getPublishedAt() != null) {

            if (track.getCatalogSongId() == null
                    || credit.getCatalogPersonId() == null) {
                throw new IllegalStateException(
                        "Published artist credit is missing its Catalog IDs");
            }

            List<CatalogSongCreditResponse> catalogCredits =
                    musicCatalogClient.getSongCredits(track.getCatalogSongId());

            CatalogSongCreditResponse catalogCredit =
                    catalogCredits.stream()
                            .filter(c -> c.personId().equals(credit.getCatalogPersonId()))
                            .filter(c -> c.role().name().equals(credit.getRole().name()))
                            .findFirst()
                            .orElseThrow(() ->
                                    new IllegalStateException(
                                            "Matching Catalog artist credit not found"));

            musicCatalogClient.updateSongCredit(
                    track.getCatalogSongId(),
                    catalogCredit.id(),
                    credit.getCatalogPersonId(),
                    request.role()
            );
        }

        credit.setRole(request.role());

        albumSubmissionRepository.save(submission);

        return getSubmissionDetails(submissionId);
    }


    @Transactional
    public AlbumSubmissionDetailResponse manuallyCreateArtistCredit(
            Long userId,
            Long submissionId,
            Long trackId,
            Long creditId) {

        AlbumSubmission submission =
                getOwnedSubmissionForEditing(userId, submissionId);

        AlbumSubmissionTrack track = submission.getTracks().stream()
                .filter(t -> t.getId().equals(trackId))
                .findFirst()
                .orElseThrow(() ->
                        new IllegalArgumentException("Track not found"));

        AlbumSubmissionTrackArtistCredit credit =
                track.getArtistCredits().stream()
                        .filter(c -> c.getId().equals(creditId))
                        .findFirst()
                        .orElseThrow(() ->
                                new IllegalArgumentException("Artist credit not found"));

        if (credit.getCatalogPersonId() != null) {
            throw new IllegalStateException(
                    "Artist credit is already resolved");
        }

        PersonResponse person = musicCatalogClient.createPerson(
                credit.getArtistName(),
                credit.getRole()
        );

        if (person == null || person.id() == null) {
            throw new IllegalStateException(
                    "Music Catalog did not return the created artist");
        }

        if (submission.getPublishedAt() != null) {
            if (track.getCatalogSongId() == null) {
                throw new IllegalStateException(
                        "Published track is missing its Catalog song ID");
            }

            musicCatalogClient.addSongCredit(
                    track.getCatalogSongId(),
                    person.id(),
                    credit.getRole()
            );
        }

        credit.setCatalogPersonId(person.id());

        albumSubmissionRepository.save(submission);

        return getSubmissionDetails(submissionId);
    }

    public String uploadAlbumArtwork(
            Long userId,
            Long submissionId,
            MultipartFile file
    ) throws IOException {

        AlbumSubmission submission =
                getOwnedSubmissionForEditing(userId, submissionId);

        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Artwork file is required");
        }

        String artworkUrl = musicMediaClient.uploadArtwork(file);

        submission.setCoverImageUrl(artworkUrl);

        // Keep published Catalog album artwork synchronized
        if (submission.getPublishedAt() != null) {
            if (submission.getCatalogAlbumId() == null) {
                throw new IllegalStateException(
                        "Published album is missing its Catalog album ID");
            }

            musicCatalogClient.updateAlbum(
                    submission.getCatalogAlbumId(),
                    new CatalogAlbumRequest(
                            submission.getTitle(),
                            submission.getDescription(),
                            artworkUrl,
                            submission.getReleaseDate(),
                            submission.getLanguage(),
                            submission.getGenre()
                    )
            );
        }

        albumSubmissionRepository.save(submission);

        return artworkUrl;
    }
}
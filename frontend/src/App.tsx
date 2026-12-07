
import { Routes, Route, Navigate } from "react-router-dom";

import LoginPage from "./features/auth/pages/LoginPage";
import OtpVerificationPage from "./features/auth/pages/OtpVerificationPage";
import HomePage from "./features/home/pages/HomePage";
import MyProfilePage from "./features/profile/pages/MyProfilePage";
import PreferencesSetupPage from "./features/onboarding/pages/PreferencesSetupPages";
import ProtectedRoute from "./features/auth/components/ProtectedRoute";
import UserSearch from "./features/user-search/components/UserSearch";
import UserProfilePage from "./features/user-search/pages/UserProfilePage";
import PeopleListPage from "./features/user-search/pages/PeopleListPage";
import DistributorRegistrationPage from "./features/distributor/pages/DistributorRegistrationPage";
import DistributorDashboardPage from "./features/distributor/pages/DistributorDashboardPage";
import AlbumSubmissionPage from "./features/distributor/pages/AlbumSubmissionPage";
import MyAlbumSubmissionsPage from "./features/distributor/pages/MyAlbumSubmissionsPage";
import AdminRoute from "./features/auth/components/AdminRoute";
import AdminDashboardPage from "./features/admin/pages/AdminDashboardPage";
import DistributorApplicationsPage from "./features/admin/pages/DistributorApplicationsPage";
import AdminAlbumSubmissionsPage from "./features/admin/pages/AdminAlbumSubmissionsPage";
import AlbumSubmissionDetailPage from "./features/admin/pages/AlbumSubmissionDetailPage";
import AlbumDetailsPage from "./features/home/pages/AlbumDetailsPage";
import { MusicPlayerProvider } from "./features/home/context/MusicPlayerContext";
import GlobalMusicPlayer from "./features/home/components/GlobalMusicPlayer";
import ArtistDetailsPage from "./features/home/pages/ArtistDetailsPage";
import EditAlbumSubmissionPage from "./features/distributor/pages/EditAlbumSubmissionPage";
import LibraryPage from "./features/home/pages/LibraryPage";
import PlaylistDetailsPage from "./features/home/pages/PlaylistDetailsPage";

function App() {
    return (
    <MusicPlayerProvider>
        <Routes>
           
            {/* Public routes */}
            <Route path="/" element={<Navigate to="/login" replace />} />

            <Route path="/login" element={<LoginPage />} />

            <Route path="/verify-otp" element={<OtpVerificationPage />} />

            {/* Protected routes */}
            <Route element={<ProtectedRoute />}>
                <Route path="/profile-setup" element={<PreferencesSetupPage />} />
                <Route path="/home" element={<HomePage />} />
                <Route path="/albums/:albumId" element={<AlbumDetailsPage />} />
                <Route path="/profile" element={<MyProfilePage />} />
                <Route path="/search" element={<UserSearch />} />
                <Route path="/users/:userId" element={<UserProfilePage />} />
                {/* <Route path="/users/:userId/followers" element={<PeopleListPage />} />
                <Route path="/users/:userId/following" element={<PeopleListPage />} /> */}
                <Route path="/users/:userId/:listType" element={<PeopleListPage />} />
                <Route path="/distributor/register" element={<DistributorRegistrationPage />}/>
                <Route path="/distributor/dashboard" element={<DistributorDashboardPage />}/>
                <Route path="/distributor/albums/new"element={<AlbumSubmissionPage />}/>
                <Route path="/distributor/albums" element={<MyAlbumSubmissionsPage />}/>
                <Route path="/distributor/albums/:submissionId/edit" element={<EditAlbumSubmissionPage />}/>
                <Route path="/library" element={<LibraryPage />} />
                <Route path="/playlists/:playlistId" element={<PlaylistDetailsPage />} />
            </Route>

            {/* Admin-only routes */}
            <Route element={<AdminRoute />}>
                    <Route path="/admin" element={<AdminDashboardPage />} />

                    <Route
                        path="/admin/distributors"
                        element={<DistributorApplicationsPage />}
                    />

                    <Route
                        path="/admin/album-submissions"
                        element={<AdminAlbumSubmissionsPage />}
                    />

                    <Route
                        path="/admin/album-submissions/:id"
                        element={<AlbumSubmissionDetailPage />}
                    />
            </Route>

            <Route path="/artists/:artistId" element={<ArtistDetailsPage />}/>
        </Routes>
          <GlobalMusicPlayer />
    </MusicPlayerProvider>
    );
}

export default App;

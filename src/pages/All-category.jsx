import { Link, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import apiClient from "../api/apiClient";
import { MEDIA_LIST, DELETE_MEDIA } from "../api/ApiUrl";
import ConfirmModal from "../components/ConfirmModal";
function AllCategory() {

    const [medias, setMedias] = useState([]);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [selectedId, setSelectedId] = useState(null);
    const [pagination, setPagination] = useState({});
    const [loading, setLoading] = useState(false);
const isLightMode = document.body.classList.contains("light-mode");

    // Filter & Search States
    const [search, setSearch] = useState("");
    const [type, setType] = useState("");
    const [page, setPage] = useState(1);

    const fetchMedias = async (searchOverride) => {
        setLoading(true);
        try {
            const response = await apiClient.get(MEDIA_LIST, {
                params: {
                    page: page,
                    limit: 8,
                    // search: search,
                    search: searchOverride !== undefined ? searchOverride : search,
                    type: type
                }
            });
            if (response.data.code === 200) {
                setMedias(response.data.data);
                setPagination(response.data.pagination);
            }
        } catch (error) {
            console.error("Error fetching media:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const delayDebounceFn = setTimeout(() => {
            setPage(1);
            fetchMedias(search);
        }, 500);

        return () => clearTimeout(delayDebounceFn);
    }, [search]);

    useEffect(() => {
        fetchMedias();
    }, [page, type]);

    const handleSearch = (e) => {
        e.preventDefault();
        setPage(1);
        fetchMedias();
    };
    const openDeletePrompt = (id) => {
        setSelectedId(id);
        setShowDeleteModal(true);
    };
    const handleConfirmDelete = async (mediaId) => {

        try {
            const response = await apiClient.delete(DELETE_MEDIA, {
                params: { media_id: selectedId }
            });
            if (response.data.code === 200) {
                setShowDeleteModal(false);
                if (medias.length === 1 && page > 1) {
                    setPage(page - 1);
                } else {
                    fetchMedias();
                }
            }
        } catch (error) {
            console.error("Delete failed:", error);
            alert("Could not delete the project. Please try again.");
        }
    };
    return (
        <>
            <div className="common_bg">
                {/* Common Section Class */}
                <div className="main_common_sec">
                    <div className="all_category">
                        <div className="cstm_container">
                            <h2 className="common_title_bk"><Link to="/dashboard"><i class="bi bi-chevron-left"></i></Link>Recent Projects</h2>

                            <div className="filter_sec">
                                <div className="form-group">
                                    <input className="form-control" type="text" placeholder="Search..."
                                        value={search} onChange={(e) => setSearch(e.target.value)} />
                                    <button type="button"><i className="bi bi-search"></i></button>
                                </div>

                                <div className="filter_icon">
                                    <div class="dropdown">
                                        <button class="btn" type="button" data-bs-toggle="dropdown" aria-expanded="false">
                                            <i class="bi bi-funnel"></i>
                                        </button>
                                        <ul class="dropdown-menu">
                                            <li><Link to="#" onClick={(e) => {
                                                e.preventDefault();
                                                setType("");
                                                setPage(1);
                                            }}>All</Link></li>
                                            <li><Link to="#" onClick={(e) => {
                                                e.preventDefault();
                                                setType("image");
                                                setPage(1);
                                            }}>Photos</Link></li>
                                            <li><Link to="#" onClick={(e) => {
                                                e.preventDefault();
                                                setType("video");
                                                setPage(1);
                                            }}>Videos</Link></li>
                                        </ul>
                                    </div>
                                </div>
                            </div>

                            <div className="grid_box">

                                {loading && medias.length === 0 ? (

                                    <div className="loader">Loading...</div>
                                ) : medias.length > 0 ? (
                                    medias.map((item) => (
                                        <div className="box" key={item.media_id}>
                                            <Link to={`/single-detail/${item.media_id}`} className="box-link">
                                                <div className="img">
                                                    <img src={item.thumbnail || item.media_url} alt="media" />
                                                    {item.media_type === "video" && (
                                                        <span>{item.video_duration}</span>
                                                    )}
                                                    <span
                                                        className="delete"
                                                        onClick={(e) => {
                                                            e.preventDefault();
                                                            e.stopPropagation();
                                                            openDeletePrompt(item.media_id);
                                                        }}
                                                    >
                                                        <i className="bi bi-trash3"></i>
                                                    </span>
                                                </div>
                                                <h4>{item.translation?.description || "Untitled Project"}</h4>
                                            </Link>
                                        </div>

                                    ))
                                ) : (
                                    <p>No projects found matching your criteria.</p>
                                )}

                            </div>




                            {pagination.total_pages > 1 && (
                                <div className="custom-pagination">
                                    <button
                                        className="page-btn prev"
                                        disabled={page === 1}
                                        onClick={() => setPage(page - 1)}
                                    >
                                        «
                                    </button>

                                    {[...Array(pagination.total_pages)].map((_, index) => (
                                        <button
                                            key={index + 1}
                                            className={`page-btn ${page === index + 1 ? 'active' : ''}`}
                                            onClick={() => setPage(index + 1)}
                                        >
                                            {index + 1}
                                        </button>
                                    ))}

                                    <button
                                        className="page-btn next"
                                        disabled={page === pagination.total_pages}
                                        onClick={() => setPage(page + 1)}
                                    >
                                        »
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>

                </div>
            </div>

            <ConfirmModal
                show={showDeleteModal}
                onClose={() => setShowDeleteModal(false)}
                onConfirm={handleConfirmDelete}
                title="Are you sure you want to delete this project?"
                description="This action cannot be undone."
                // image={`${process.env.PUBLIC_URL}/assets/images/logo.svg`}
                 image={
                        isLightMode
                            ? `${process.env.PUBLIC_URL}/assets/images/light-logo.svg`
                            : `${process.env.PUBLIC_URL}/assets/images/logo.svg`
                    }
                confirmText="Delete"
                loading={loading}
            />
        </>
    );
};

export default AllCategory;
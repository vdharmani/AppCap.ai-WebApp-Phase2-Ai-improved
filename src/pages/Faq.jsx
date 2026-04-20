import { Link, useNavigate } from "react-router-dom";
import { useState, useRef, useEffect } from "react";
import apiClient from "../api/apiClient";
import { showError } from "../services/toastService";
import { GET_FAQS } from "../api/ApiUrl";

function Faq() {

    const navigate = useNavigate();
    const [faqs, setFaqs] = useState([]);
    const [open, setOpen] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchFaqs();
    }, []);

    const fetchFaqs = async () => {
        setLoading(true);
        try {
            const response = await apiClient.get(`${GET_FAQS}?search=`);

            if (response.data.code === 200) {
                setFaqs(response.data.data);
            } else {
                showError("Failed to load FAQs");
            }
        } catch (error) {
            console.error("Error fetching FAQs:", error);
            showError("Failed to load FAQs");
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <div className="common_bg">
                <div className="main_common_sec">
                    <div className="faq_sec">
                        <div className="cstm_container">
                            <div className="box">
                                <h2>FAQ's</h2>

                                {/* FAQ 1 */}
                                {faqs.map((faq, index) => (

                                    <FaqItem
                                        key={faq.id}
                                        title={faq.question}
                                        isOpen={open === index}
                                        onClick={() => setOpen(open === index ? null : index)}
                                    >
                                        {faq.answer}
                                    </FaqItem>
                                ))}

                                {/*<FaqItem
                                    title="What is this platform about?"
                                    isOpen={open === 1}
                                    onClick={() => setOpen(open === 1 ? null : 1)}
                                >
                                    This platform is designed to provide a comprehensive solution for managing and optimizing your digital presence.
                                </FaqItem>*/}

                                {/* FAQ 2 */}
                                {/*<FaqItem
                                    title="How do I upload content?"
                                    isOpen={open === 2}
                                    onClick={() => setOpen(open === 2 ? null : 2)}
                                >
                                    You can upload content by navigating to the "Upload" section and following the prompts.
                                </FaqItem>*/}

                                {/* FAQ 3 */}
                                {/*<FaqItem
                                    title="Is my data secure?"
                                    isOpen={open === 3}
                                    onClick={() => setOpen(open === 3 ? null : 3)}
                                >
                                    Yes, we implement industry-standard security measures to protect your data.
                                </FaqItem>*/}

                                {/* FAQ 4 */}
                                {/*<FaqItem
                                    title="Can I edit my content later?"
                                    isOpen={open === 4}
                                    onClick={() => setOpen(open === 4 ? null : 4)}
                                >
                                    Yes, you can edit your content at any time from the "Manage Content" section.
                                </FaqItem>*/}

                            </div>
                            <div className="button">
                                <button
                                    onClick={() => navigate(-1)}
                                    className="btn"
                                >
                                    <i className="bi bi-chevron-left"></i> Back
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

function FaqItem({ title, children, isOpen, onClick }) {
    const contentRef = useRef();

    return (
        <div className={`faq_item ${isOpen ? "active" : ""}`}>
            <div className="faq_question" onClick={onClick}>
                <h3>{title}</h3>
                <span className="icon">{isOpen ? "-" : "+"}</span>
            </div>

            <div
                ref={contentRef}
                className="faq_answer"
                style={{
                    maxHeight: isOpen ? contentRef.current?.scrollHeight + "px" : "0px"
                }}
            >
                <p>{children}</p>
            </div>
        </div>
    );
}

export default Faq;
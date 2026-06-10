import { useNavigate } from "react-router-dom";
import { useState, useEffect, useRef } from "react";
import apiClient from "../api/apiClient";
import { GET_FAQS } from "../api/ApiUrl";
import Seo from "../components/Seo";

const FAQS = [
    {
        "id": 1,
        "question": "How do I buy credits?",
        "answer": "Open Pricing, choose a pack, complete in-app purchase."
    },
    {
        "id": 2,
        "question": "Can I translate longer videos?",
        "answer": "Yes. Ensure you have enough credits for the full length."
    },
    {
        "id": 5,
        "question": "What happens when credits run out?",
        "answer": "Translation pauses. Refill credits to continue instantly."
    }
];

function Faq() {
    const navigate = useNavigate();
    const [faqs, setFaqs] = useState(FAQS);
    const [open, setOpen] = useState(null);

    useEffect(() => {
        fetchFaqs();
    }, []);

    const fetchFaqs = async () => {
        try {
            const response = await apiClient.get(`${GET_FAQS}?search=`);
            if (response.data.code === 200 && response.data.data?.length > 0) {
                setFaqs(response.data.data);
            }
        } catch (error) {

        }
    };

    return (
        <>
            <Seo
                title="FAQ"
                description="Frequently asked questions about AppCap.ai — how caption preparation works, language support, pricing, privacy, and more."
                path="/faq"
            />

            <div className="common_bg">
                <div className="main_common_sec">
                    <div className="faq_sec">
                        <div className="cstm_container">

                            <div className="box">

                                <div className="faq_header">
                                    <a
                                        href="/"
                                        onClick={(e) => { e.preventDefault(); navigate(-1); }}
                                        className="back_btn"
                                    >
                                        <i className="bi bi-chevron-left"></i> Back
                                    </a>
                                    <h2>FAQ's</h2>
                                </div>

                                {faqs.map((faq, index) => (
                                    <FaqItem
                                        key={faq.id}
                                        title={faq.question}
                                        isOpen={open === index}
                                        onToggle={() => setOpen(open === index ? null : index)}
                                    >
                                        {faq.answer}
                                    </FaqItem>
                                ))}

                            </div>

                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

function FaqItem({ title, children, isOpen, onToggle }) {
    const ref = useRef(null);

    useEffect(() => {
        if (ref.current) ref.current.open = isOpen;
    }, [isOpen]);

    return (
        <details ref={ref} name="faq-group" className="faq_item">

            <summary
                className="faq_question"
                onClick={(e) => { e.preventDefault(); onToggle(); }}
            >
                <h3>{title}</h3>
                <span className="icon"></span>
            </summary>

            <div className="faq_answer">
                <p>{children}</p>
            </div>

        </details>
    );
}

export default Faq;
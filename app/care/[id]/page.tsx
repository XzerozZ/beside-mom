"use client";
import { API_URL } from "@/config/config";

import React, { useEffect } from "react";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { CareItem } from "@/app/interface";
import "@/app/component/css/loader.css";
import Swal from "sweetalert2";
import Chatbot from "@/app/component/chatbot";

const Page = () => {
  const router = useRouter();
  const param = useParams();
  const token = localStorage.getItem("token");
  const [care, setCare] = React.useState<CareItem>();
  const [showChat, setShowChat] = React.useState<boolean>(false);

  const fetchCare = React.useCallback(async (id: string, token: string) => {
    try {
      const res = await fetch(`${API_URL}/care/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (res.status === 200) {
        const data = await res.json();
        setCare(data.result);
      } else {
        console.error("Failed to fetch care data");
        await Swal.fire({
          title: "Please login again your token is expired!",
          icon: "error",
          showCancelButton: false,
          confirmButtonText: "OK",
          confirmButtonColor: "#B36868",
        });
        router.replace("/auth/login");
      }
    } catch (error) {
      console.error("An error occurred while fetching care data:", error);
    }
  }, [router]);

  const [loading, setLoading] = React.useState<boolean>(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!token) {
        console.error("Token is missing. Please log in.");
        await Swal.fire({
          title: "Please login again your token is expired!",
          icon: "error",
          showCancelButton: false,
          confirmButtonText: "OK",
        });
        router.replace("/auth/login");
        return;
      }
      if (param.id && typeof param.id === "string") {
        await fetchCare(param.id, token);
      } else {
        console.error("Invalid or missing parameter: id");
      }
      setLoading(false);
    };

    fetchData();
  }, [token, param.id, fetchCare, router]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen mt-[-160px] max-sm:mt-[-112px]">
        <div className="loader"></div>
      </div>
    );
  } else {
    return (
      <div className="">
        <div className="flex flex-col items-center gap-[30px]">
          <h1 className="font-bold w-[1312px] text-[20px] text-left max-xl:w-[770px] max-sm:w-[324px]">
            การดูแลทารก {" >> "} {care?.title}
          </h1>
          <div className="w-[1312px] max-xl:w-[770px] max-sm:w-[358px] flex flex-col gap-[20px] ">
            {care?.type === "image" ? (
              care.assets?.map((item: { link: string }, index: number) => (
                <div key={index} className="flex justify-center">
                  <Image
                    src={item.link}
                    alt="care"
                    width={600}
                    height={400}
                    className="object-contain w-[80%] h-auto "
                  />
                </div>
              ))
            ) : care?.type === "video" ? (
              care.assets?.map((item: { link: string }, index: number) => (
                <div key={index} className="flex justify-center">
                  <iframe
                    src={item?.link
                      ?.replace("watch?v=", "embed/")
                      .replace("youtu.be/", "youtube.com/embed/")}
                    className="object-cover w-2/4 h-[500px] max-xl:h-[300px] max-sm:h-[200px]"
                    title="YouTube video player"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                    width={`100%`}
                  >
                    src=
                    {item?.link
                      ?.replace("watch?v=", "embed/")
                      .replace("youtu.be/", "youtube.com/embed/")}
                  </iframe>
                </div>
              ))
            ) : (
              <div>
                {!care ? (
                  <div className="flex justify-center items-center h-screen mt-[-160px] max-sm:mt-[-112px]">
                    <div className="loader"></div>
                  </div>
                ) : (
                  <p>No assets available for this care item.</p>
                )}
              </div>
            )}
            <div>
              <h2 className="font-bold text-[16px] text-left">{care?.title}</h2>
            </div>
            <pre className="font-noto-sans-thai whitespace-pre-wrap">
              {care?.desc}
            </pre>
          </div>
        </div>
        <Chatbot showChat={showChat} setShowChat={setShowChat} />
      </div>
    );
  }
};
export default Page;

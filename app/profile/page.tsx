"use client";
import { useRouter } from "next/navigation";
import { useLogout } from "@/app/hooks/useLogout";
import { useLocalStorageValue } from "@/app/hooks/useLocalStorageValue";
import { API_URL } from "@/config/config";

import React from "react";
import Image from "next/image";
import { User } from "@/app/interface";
import Swal from "sweetalert2";
import "@/app/component/css/loader.css";

const PageProfile = () => {
  const router = useRouter();
  const logout = useLogout();
  const token = useLocalStorageValue("token");
  const uid = useLocalStorageValue("u_id");
  const [momData, setMomData] = React.useState<User>();
  const [loading, setLoading] = React.useState<boolean>(true);

  const fetchMomData = async (id: string, key: string) => {
    const res = await fetch(`${API_URL}/user/info/${id}`, {
      headers: {
        Authorization: `Bearer ${key}`,
      },
    });
    if (res.status === 200) {
      const data = await res.json();
      setMomData(data.result);
    } else {
      console.error("Failed to fetch mom data");
    }
  };

  React.useEffect(() => {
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
      if (token && uid) {
        fetchMomData(uid, token);
        setLoading(false);
      }
    };
    if (token && uid) {
      fetchData();
    }
  }, [token, uid, router]);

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
          <div className="  flex-col justify-between h-full xl:hidden text-[20px] text-left max-xl:w-[770px]  max-sm:w-[324px]">
            <div className="flex flex-row justify-between ">
              <h1 className="font-bold">โปรไฟล์</h1>
            </div>
            <div className="flex flex-col gap-[40px] mt-[40px]">
              <div className="flex flex-col gap-[24px] mx-auto w-[180px]">
                <Image
                  src={momData?.image_link || "/baby.png"}
                  width={96}
                  height={96}
                  alt="profilepicture"
                  className="object-cover rounded-full w-44 h-44"
                ></Image>
                <h1 className="font-bold text-[16px] text-center">
                  {momData?.fname + " " + momData?.lname}
                </h1>
              </div>
            </div>
            <div className="mt-[40px] flex justify-center">
              <button
                className="font-bold text-[16px] text-[#B36868] text-center"
                onClick={async () => {
                  const result = await Swal.fire({
                    title: "Are you sure?",
                    text: "You will be logged out!",
                    icon: "warning",
                    showCancelButton: true,
                    confirmButtonText: "Yes, log out!",
                    cancelButtonText: "Cancel",
                    confirmButtonColor: "#B36868",
                  });

                  if (result.isConfirmed) {
                    logout();
                  }
                }}
              >
                ออกจากระบบ
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }
};

export default PageProfile;

import React from "react";
import { useNavigate } from "react-router-dom";
import { useEnterprise, Membership } from "@/context/EnterpriseContext";
import { Building2, ArrowRight } from "lucide-react";
import logoImg from "@/assets/Sthitih_Logo.png";

const SelectEnterprise: React.FC = () => {
  const { memberships, setActiveMembership } = useEnterprise();
  const navigate = useNavigate();

  // If somehow the user reached here with 0 or 1 membership, handle gracefully
  React.useEffect(() => {
    if (memberships.length === 0) {
      navigate("/user-dashboard", { replace: true });
    } else if (memberships.length === 1) {
      setActiveMembership(memberships[0]);
      navigate("/enterprise", { replace: true });
    }
  }, [memberships, navigate, setActiveMembership]);

  const handleSelect = (membership: Membership) => {
    setActiveMembership(membership);
    navigate("/enterprise");
  };

  if (memberships.length <= 1) return null;

  return (
    <div
      className="min-h-screen flex items-center justify-center bg-cover bg-center p-4 relative"
      style={{
        backgroundImage: `url('https://images.unsplash.com/photo-1544256718-3bcf237f3974?auto=format&fit=crop&q=80')`,
        backgroundBlendMode: "overlay",
        backgroundColor: "rgba(44, 24, 16, 0.8)",
      }}
    >
      <div className="max-w-xl w-full bg-white/95 backdrop-blur-md rounded-2xl shadow-2xl overflow-hidden border border-white/20 p-8 relative z-10">
        <div className="flex justify-center mb-6">
          <img
            src={logoImg}
            alt="Sthitih Logo"
            className="h-16 w-auto object-contain"
          />
        </div>
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-[#2C1810]">
            Select Your Workspace
          </h2>
          <p className="text-[#8B5A2B] mt-2">
            You belong to multiple organizations. Please select one to continue.
          </p>
        </div>

        <div className="space-y-4">
          {memberships.map((membership, index) => (
            <button
              key={`${membership.enterpriseId}-${index}`}
              onClick={() => handleSelect(membership)}
              className="w-full text-left p-4 rounded-xl border border-gray-200 hover:border-[#8B5A2B] hover:shadow-md transition-all duration-200 group flex items-center justify-between"
              style={{ backgroundColor: "#FDF6E9" }}
            >
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-lg bg-white shadow-sm group-hover:bg-[#8B5A2B] group-hover:text-white transition-colors">
                  <Building2 size={24} />
                </div>
                <div>
                  <h3 className="font-semibold text-lg text-[#2C1810]">
                    {membership.enterpriseName}
                  </h3>
                  <p className="text-sm text-[#8B5A2B]">
                    Role: <span className="capitalize">{membership.role}</span>
                    {membership.programName && ` • Program: ${membership.programName}`}
                  </p>
                </div>
              </div>
              <ArrowRight className="text-[#C66B3D] opacity-0 group-hover:opacity-100 transition-opacity transform group-hover:translate-x-1" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SelectEnterprise;

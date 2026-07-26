import React, { createContext, useContext, useState, ReactNode } from "react";

export interface Membership {
  enterpriseId: string;
  enterpriseName: string;
  role: string;
  programId?: string;
  programName?: string;
}

interface EnterpriseContextType {
  memberships: Membership[];
  activeMembership: Membership | null;
  setMemberships: (memberships: Membership[]) => void;
  setActiveMembership: (membership: Membership | null) => void;
  clearEnterpriseContext: () => void;
}

const EnterpriseContext = createContext<EnterpriseContextType | undefined>(undefined);

export const EnterpriseProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [memberships, setMembershipsState] = useState<Membership[]>(() => {
    try {
      const stored = localStorage.getItem("memberships");
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const [activeMembership, setActiveMembershipState] = useState<Membership | null>(() => {
    try {
      const stored = localStorage.getItem("activeMembership");
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  const setMemberships = (newMemberships: Membership[]) => {
    setMembershipsState(newMemberships);
    localStorage.setItem("memberships", JSON.stringify(newMemberships));
  };

  const setActiveMembership = (membership: Membership | null) => {
    setActiveMembershipState(membership);
    if (membership) {
      localStorage.setItem("activeMembership", JSON.stringify(membership));
    } else {
      localStorage.removeItem("activeMembership");
    }
  };

  const clearEnterpriseContext = () => {
    setMembershipsState([]);
    setActiveMembershipState(null);
    localStorage.removeItem("memberships");
    localStorage.removeItem("activeMembership");
  };

  return (
    <EnterpriseContext.Provider
      value={{
        memberships,
        activeMembership,
        setMemberships,
        setActiveMembership,
        clearEnterpriseContext,
      }}
    >
      {children}
    </EnterpriseContext.Provider>
  );
};

export const useEnterprise = () => {
  const context = useContext(EnterpriseContext);
  if (context === undefined) {
    throw new Error("useEnterprise must be used within an EnterpriseProvider");
  }
  return context;
};

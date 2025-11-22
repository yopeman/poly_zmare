import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Pressable,
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from "expo-router";

const ThreeDotMenu = () => {
  const [visible, setVisible] = useState(false);
  const { token, setToken, setAdminInfo } = useAuth();
  const router = useRouter();

  const toggleModal = () => setVisible((prev) => !prev);

  const handleNavigate = (path) => {
    setVisible(false);
    router.push(path);
  };

  return (
    <View style={styles.container}>
      {/* 3-dot icon */}
      <TouchableOpacity onPress={toggleModal} hitSlop={10}>
        <MaterialIcons name="more-vert" size={32} color="#fff" style={{marginRight: 16}} />
      </TouchableOpacity>

      {/* Floating menu modal */}
      <Modal
        visible={visible}
        transparent
        animationType="fade"
        onRequestClose={toggleModal}
      >
        <Pressable style={styles.overlay} onPress={toggleModal}>
          <View style={styles.menuContainer}>
            <Text style={styles.menuHeader}>Menu</Text>

            {/* <Pressable style={styles.menuItem} onPress={() => handleNavigate("/setting")}>
              <Text style={styles.menuText}>Settings</Text>
            </Pressable> */}

            {!token ? 
            <Pressable style={styles.menuItem} onPress={() => handleNavigate("/login")}>
              <Text style={styles.menuText}>Login</Text>
            </Pressable>
            :
            <Pressable style={styles.menuItem} onPress={() => {
              setToken(null);
              setAdminInfo(null);              
              setTimeout(() => { router.replace('/'); }, 1000);
            }}>
              <Text style={styles.menuText}>Logout</Text>
            </Pressable>}

            {token && <Pressable
              style={styles.menuItem}
              onPress={() => handleNavigate("/user_management")}
            >
              <Text style={styles.menuText}>User Management</Text>
            </Pressable>}

           {token && <Pressable
              style={styles.menuItem}
              onPress={() => handleNavigate("/mezmur_management")}
            >
              <Text style={styles.menuText}>Mezmur Management</Text>
            </Pressable>}

            <Pressable style={styles.menuItem} onPress={() => handleNavigate("/about")}>
              <Text style={styles.menuText}>About</Text>
            </Pressable>

            <Pressable style={styles.menuItem} onPress={() => handleNavigate("/help")}>
              <Text style={styles.menuText}>Help</Text>
            </Pressable>

            <Pressable onPress={toggleModal} style={styles.closeButton}>
              <Text style={styles.closeText}>Close</Text>
            </Pressable>
          </View>
        </Pressable>
      </Modal>
    </View>
  );
};

/* -------------------------- Styles -------------------------- */
const styles = StyleSheet.create({
  container: {
    justifyContent: "center",
    alignItems: "center",
  },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.2)",
    justifyContent: "flex-start",
    alignItems: "flex-end",
  },
  menuContainer: {
    marginTop: 50,
    marginRight: 10,
    backgroundColor: "#fff",
    borderRadius: 10,
    width: 220,
    paddingVertical: 8,
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 5,
  },
  menuHeader: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
    paddingHorizontal: 16,
    paddingBottom: 6,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#ddd",
  },
  menuItem: {
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  menuText: {
    fontSize: 15,
    color: "#333",
  },
  closeButton: {
    paddingVertical: 10,
    marginTop: 4,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "#eee",
  },
  closeText: {
    textAlign: "center",
    color: "#e53935",
    fontWeight: "600",
  },
});

export default ThreeDotMenu;

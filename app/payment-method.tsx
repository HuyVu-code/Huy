import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const BANKS = [
  { id: "vcb", name: "Vietcombank" },
  { id: "tcb", name: "Techcombank" },
  { id: "vpb", name: "VPBank" },
  { id: "mb", name: "MB Bank" },
  { id: "acb", name: "ACB" },
];

const METHODS = [
  {
    id: "cash",
    title: "Tiền mặt",
    icon: "cash-outline",
    sub: "Thanh toán khi nhận hàng",
  },
  {
    id: "card",
    title: "Thẻ Tín dụng/ Ghi nợ",
    icon: "card-outline",
    sub: "Visa, Mastercard, JCB",
    hasAdd: true,
  },
  {
    id: "banking",
    title: "ATM/ Internet Banking",
    icon: "business-outline",
    sub: "Thanh toán qua ứng dụng ngân hàng",
    hasBanks: true,
  },
];

export default function PaymentMethodScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();

  const cardLabel = params.cardLabel as string;
  const currentMethod = (params.currentMethod as string) || "Tiền mặt";

  const [selected, setSelected] = useState(currentMethod);
  const [selectedBank, setSelectedBank] = useState("");

  useEffect(() => {
    if (cardLabel) setSelected("Thẻ Tín dụng/ Ghi nợ");
  }, [cardLabel]);

  const onSelectBank = (bankName: string) => {
    setSelectedBank(bankName);
    setSelected("ATM/ Internet Banking");
  };

  const handleConfirm = () => {
    let displayPayment = selected;

    if (selected === "ATM/ Internet Banking" && !selectedBank) {
      alert("Vui lòng chọn ngân hàng thanh toán!");
      return;
    }

    if (selected === "Thẻ Tín dụng/ Ghi nợ" && cardLabel) {
      displayPayment = `Visa (${cardLabel})`;
    } else if (selected === "ATM/ Internet Banking" && selectedBank) {
      displayPayment = `ATM (${selectedBank})`;
    }

    router.push({
      pathname: "/checkout",
      params: {
        ...params,
        selectedPayment: selected,
        displayPayment: displayPayment,
        bankName: selectedBank,
      },
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar
        barStyle="light-content"
        translucent
        backgroundColor="transparent"
      />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Phương thức thanh toán</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.list}>
        <Text style={styles.sectionLabel}>Chọn phương thức thanh toán</Text>

        {METHODS.map((item) => (
          <View key={item.id} style={styles.itemWrapper}>
            <TouchableOpacity
              style={[
                styles.item,
                selected === item.title && styles.itemActive,
              ]}
              onPress={() => setSelected(item.title)}
            >
              <View style={styles.iconContainer}>
                <Ionicons name={item.icon as any} size={24} color="#EE4D2D" />
              </View>
              <View style={styles.itemInfo}>
                <Text style={styles.itemTitle}>{item.title}</Text>
                <Text style={styles.itemSub}>
                  {item.id === "card" && cardLabel
                    ? `Đã liên kết: ${cardLabel}`
                    : item.sub}
                </Text>
              </View>
              <View
                style={[
                  styles.radio,
                  selected === item.title && styles.radioActive,
                ]}
              >
                {selected === item.title && <View style={styles.radioInner} />}
              </View>
            </TouchableOpacity>

            {item.hasBanks && selected === "ATM/ Internet Banking" && (
              <View style={styles.bankList}>
                {BANKS.map((bank) => (
                  <TouchableOpacity
                    key={bank.id}
                    style={styles.bankItem}
                    onPress={() => onSelectBank(bank.name)}
                  >
                    <Text
                      style={[
                        styles.bankName,
                        selectedBank === bank.name && styles.bankActive,
                      ]}
                    >
                      {bank.name}
                    </Text>
                    {selectedBank === bank.name && (
                      <Ionicons
                        name="checkmark-circle"
                        size={18}
                        color="#EE4D2D"
                      />
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            )}

            {item.hasAdd && (
              <TouchableOpacity
                style={styles.addCardBtn}
                onPress={() =>
                  router.push({ pathname: "/add-card", params: { ...params } })
                }
              >
                <Ionicons name="add" size={20} color="#999" />
                <Text style={styles.addCardText}>Thêm thẻ mới</Text>
                <Ionicons
                  name="chevron-forward"
                  size={16}
                  color="#666"
                  style={{ marginLeft: "auto" }}
                />
              </TouchableOpacity>
            )}
          </View>
        ))}
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity style={styles.confirmBtn} onPress={handleConfirm}>
          <Text style={styles.confirmText}>Xác nhận</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#1A1A1A" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 15,
    paddingTop: 50,
    paddingBottom: 15,
    backgroundColor: "#262626",
  },
  headerTitle: { fontSize: 17, fontWeight: "bold", color: "#fff" },
  sectionLabel: { padding: 15, color: "#999", fontSize: 14 },
  list: { flex: 1 },
  itemWrapper: {
    backgroundColor: "#262626",
    borderBottomWidth: 1,
    borderBottomColor: "#333",
  },
  item: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 15,
    paddingVertical: 18,
  },
  itemActive: { backgroundColor: "#2d2d2d" },
  iconContainer: { width: 40, alignItems: "flex-start" },
  itemInfo: { flex: 1 },
  itemTitle: { fontSize: 15, fontWeight: "500", color: "#fff" },
  itemSub: { fontSize: 12, color: "#999", marginTop: 2 },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "#444",
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 10,
  },
  radioActive: { borderColor: "#EE4D2D" },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#EE4D2D",
  },
  bankList: {
    paddingLeft: 55,
    paddingRight: 15,
    paddingBottom: 10,
    backgroundColor: "#2d2d2d",
  },
  bankItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 12,
    borderBottomWidth: 0.5,
    borderBottomColor: "#444",
  },
  bankName: { color: "#999", fontSize: 14 },
  bankActive: { color: "#EE4D2D", fontWeight: "bold" },
  addCardBtn: {
    flexDirection: "row",
    alignItems: "center",
    marginLeft: 55,
    paddingRight: 15,
    paddingBottom: 15,
    marginTop: -5,
  },
  addCardText: { color: "#999", marginLeft: 10, fontSize: 14 },
  footer: { padding: 15, backgroundColor: "#262626" },
  confirmBtn: {
    backgroundColor: "#EE4D2D",
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
  },
  confirmText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
});

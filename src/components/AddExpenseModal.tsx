import React from "react";
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableWithoutFeedback,
  Keyboard,
} from "react-native";
import { ExpenseCategory } from "../types";
import { CATEGORIES } from "../hooks/useExpenses";

interface Props {
  visible: boolean;
  amount: string;
  note: string;
  category: ExpenseCategory;
  onChangeAmount: (v: string) => void;
  onChangeNote: (v: string) => void;
  onChangeCategory: (c: ExpenseCategory) => void;
  onSave: () => void;
  onClose: () => void;
}

export const AddExpenseModal: React.FC<Props> = ({
  visible,
  amount,
  note,
  category,
  onChangeAmount,
  onChangeNote,
  onChangeCategory,
  onSave,
  onClose,
}) => {
  return (
    <Modal visible={visible} animationType="slide" transparent>
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={styles.modalBackdrop}>
          <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === "ios" ? "padding" : "height"}
          >
            <View style={styles.modalInnerWrapper}>
              <ScrollView
                contentContainerStyle={styles.modalScrollContent}
                keyboardShouldPersistTaps="handled"
              >
                <View style={styles.modalContent}>
                  <Text style={styles.modalTitle}>New Expense</Text>

                  <Text style={styles.inputLabel}>Amount</Text>
                  <TextInput
                    value={amount}
                    onChangeText={onChangeAmount}
                    keyboardType="numeric"
                    placeholder="0.00"
                    style={styles.input}
                    returnKeyType="done"
                    onSubmitEditing={onSave}
                  />

                  <Text style={styles.inputLabel}>Category</Text>
                  <View style={styles.categoryRow}>
                    {CATEGORIES.map((cat) => (
                      <TouchableOpacity
                        key={cat}
                        onPress={() => onChangeCategory(cat)}
                        style={[
                          styles.categoryChip,
                          category === cat && styles.categoryChipActive,
                        ]}
                      >
                        <Text
                          style={[
                            styles.categoryChipText,
                            category === cat && styles.categoryChipTextActive,
                          ]}
                        >
                          {cat}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>

                  <Text style={styles.inputLabel}>Note (optional)</Text>
                  <TextInput
                    value={note}
                    onChangeText={onChangeNote}
                    placeholder="e.g., Lunch with friends"
                    style={[
                      styles.input,
                      { height: 70, textAlignVertical: "top" },
                    ]}
                    multiline
                  />

                  <View style={styles.modalButtonsRow}>
                    <TouchableOpacity
                      onPress={onClose}
                      style={[styles.modalButton, styles.modalButtonGhost]}
                    >
                      <Text style={styles.modalButtonGhostText}>Cancel</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      onPress={onSave}
                      style={[
                        styles.modalButton,
                        styles.modalButtonPrimary,
                      ]}
                    >
                      <Text style={styles.modalButtonPrimaryText}>Save</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </ScrollView>
            </View>
          </KeyboardAvoidingView>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.35)",
  },
  modalInnerWrapper: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 16,
  },
  modalScrollContent: {
    flexGrow: 1,
    justifyContent: "center",
  },
  modalContent: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 12,
  },
  inputLabel: {
    fontSize: 13,
    color: "#6B7280",
    marginBottom: 4,
    marginTop: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 14,
    backgroundColor: "#F9FAFB",
  },
  categoryRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginVertical: 4,
  },
  categoryChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#D1D5DB",
    marginRight: 6,
    marginBottom: 6,
  },
  categoryChipActive: {
    backgroundColor: "#2563EB",
    borderColor: "#2563EB",
  },
  categoryChipText: {
    fontSize: 12,
    color: "#374151",
  },
  categoryChipTextActive: {
    color: "#FFFFFF",
  },
  modalButtonsRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 16,
  },
  modalButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 10,
  },
  modalButtonGhost: {
    backgroundColor: "#E5E7EB",
  },
  modalButtonGhostText: {
    color: "#111827",
    fontWeight: "500",
  },
  modalButtonPrimary: {
    backgroundColor: "#2563EB",
    marginLeft: 8,
  },
  modalButtonPrimaryText: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
});

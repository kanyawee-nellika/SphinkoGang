import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFF9F5",
  },
  content: {
    padding: 20,
  },
  title: {
    fontSize: 26,
    fontWeight: "800",
    color: "#594438",
  },
  date: {
    fontSize: 14,
    color: "#A58B7C",
    marginTop: 6,
    marginBottom: 20,
  },
  card: {
    backgroundColor: "#FFFFFF",
    padding: 18,
    borderRadius: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#F0E5DD",
  },
  mealTitle: {
    fontSize: 19,
    fontWeight: "700",
    color: "#80513D",
  },
  progress: {
    fontSize: 13,
    color: "#A58B7C",
    marginTop: 6,
    marginBottom: 14,
  },
  note: {
    fontSize: 12,
    color: "#A58B7C",
    marginTop: 6,
    marginBottom: 10,
  },
  foodRow: {
    fontSize: 14,
    color: "#594438",
    paddingVertical: 4,
  },
  catCard: {
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: "#F5EDE7",
  },
  catHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  catName: {
    fontSize: 17,
    fontWeight: "700",
    color: "#594438",
  },
  catTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: "#B87556",
    backgroundColor: "#FFFCFA",
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxChecked: {
    backgroundColor: "#B87556",
  },
  checkboxMark: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
  foodName: {
    fontSize: 12,
    color: "#A58B7C",
    marginTop: 4,
  },
  saveStatus: {
    fontSize: 11,
    color: "#A58B7C",
  },
  amountRow: {
    flexDirection: "row",
    gap: 20,
  },
  amountColumn: {
    flex: 1,
  },
  label: {
    fontSize: 12,
    color: "#A58B7C",
    marginBottom: 6,
  },
  expected: {
    fontSize: 18,
    fontWeight: "700",
    color: "#80513D",
    paddingVertical: 10,
  },
  input: {
    borderWidth: 1,
    borderColor: "#E8D8CD",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 17,
    color: "#594438",
    backgroundColor: "#FFFCFA",
  },
  bottomRow: {
    marginTop: 12,
  },
  difference: {
    fontSize: 13,
    fontWeight: "600",
    color: "#80513D",
  },
  error: {
    color: "#D04444",
    marginBottom: 12,
  },
  addRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 12,
  },
  addInput: {
    width: 90,
    paddingVertical: 6,
    fontSize: 14,
  },
  addButton: {
    backgroundColor: "#B87556",
    borderRadius: 10,
    paddingHorizontal: 20,
    justifyContent: "center",
  },
  minusButton: {
    backgroundColor: "#D04444",
  },
  addButtonText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 18,
  },
  quickRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 14,
  },
  quickButton: {
    flex: 1,
    backgroundColor: "#B87556",
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
  },
  quickButtonText: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "800",
  },
  historyButton: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E8D8CD",
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: "center",
    marginBottom: 16,
  },
  historyButtonText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#80513D",
  },
});

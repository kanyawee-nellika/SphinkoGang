import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: "#FFF9F5",
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  pageTitle: {
    fontSize: 24,
    fontWeight: "800",
    color: "#49352D",
    marginBottom: 8,
  },
  description: {
    fontSize: 14,
    color: "#927B70",
    marginBottom: 16,
    lineHeight: 21,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#49352D",
    marginTop: 20,
    marginBottom: 10,
  },
  formCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#F0E3DC",
    padding: 14,
    marginBottom: 10,
    gap: 8,
  },
  label: {
    fontSize: 13,
    color: "#927B70",
    marginTop: 4,
  },
  input: {
    backgroundColor: "#FFF9F5",
    borderWidth: 1,
    borderColor: "#E8D8CE",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: "#49352D",
  },
  inputRow: {
    flexDirection: "row",
    gap: 10,
  },
  inputColumn: {
    flex: 1,
    gap: 6,
  },
  catName: {
    fontSize: 15,
    fontWeight: "700",
    color: "#49352D",
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 6,
  },
  chip: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E8D8CE",
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  chipSelected: {
    backgroundColor: "#B77B61",
    borderColor: "#B77B61",
  },
  chipText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#49352D",
  },
  chipTextSelected: {
    color: "#FFFFFF",
  },
  dateText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#49352D",
    marginTop: 4,
    marginBottom: 12,
  },
  helper: {
    fontSize: 12,
    color: "#A18D82",
    marginBottom: 12,
  },
  button: {
    backgroundColor: "#B77B61",
    borderRadius: 10,
    paddingVertical: 13,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 6,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  errorCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E5A49A",
    padding: 14,
    marginBottom: 12,
    gap: 12,
  },
  errorText: {
    color: "#C0392B",
    flex: 1,
  },
  closeText: {
    color: "#B36B4D",
    fontWeight: "700",
  },
  message: {
    color: "#3E7D4F",
    fontWeight: "700",
    marginBottom: 12,
  },
  planRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: "#F0E3DC",
  },
  planInfo: {
    flex: 1,
    gap: 4,
  },
  activeText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#3E7D4F",
  },
  smallButton: {
    backgroundColor: "#B77B61",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  deleteButton: {
    backgroundColor: "#D04444",
  },
  smallButtonText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  cancelButton: {
    backgroundColor: "#8B7161",
  },
  quickHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  linkText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#B36B4D",
  },
  quickInput: {
    flex: 1,
    minWidth: 0,
  },
  quickRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 6,
  },
  quickChip: {
    backgroundColor: "#FFF3EB",
    borderWidth: 1,
    borderColor: "#E8D8CE",
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  quickChipText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#B36B4D",
  },
});

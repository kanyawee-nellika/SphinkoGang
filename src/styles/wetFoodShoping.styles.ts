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
    marginBottom: 8,
  },
  subTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#49352D",
    marginTop: 16,
    marginBottom: 10,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#F0E3DC",
    padding: 14,
    marginBottom: 10,
    gap: 12,
  },
  resultCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#F0E3DC",
    padding: 16,
    marginBottom: 12,
  },
  label: {
    fontSize: 13,
    color: "#927B70",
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
  foodName: {
    fontSize: 15,
    fontWeight: "700",
    color: "#49352D",
    marginBottom: 4,
  },
  unit: {
    fontSize: 12,
    color: "#A18D82",
    marginTop: 5,
  },
  helper: {
    fontSize: 12,
    color: "#A18D82",
    marginTop: 4,
  },
  resultDetails: {
    marginTop: 16,
    gap: 10,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  value: {
    fontSize: 14,
    fontWeight: "700",
    color: "#49352D",
  },
  purchaseSummary: {
    marginTop: 16,
    padding: 12,
    backgroundColor: "#FFF3EB",
    borderRadius: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  purchaseLabel: {
    fontWeight: "700",
    color: "#49352D",
  },
  purchaseAmount: {
    fontSize: 22,
    fontWeight: "800",
    color: "#B36B4D",
  },
  divider: {
    height: 1,
    backgroundColor: "#EADBD2",
    marginVertical: 20,
  },
  progressCard: {
    backgroundColor: "#FFF3EB",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  progressLabel: {
    color: "#927B70",
  },
  progressValue: {
    fontSize: 20,
    fontWeight: "800",
    color: "#B36B4D",
  },
  shoppingRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#F0E3DC",
    padding: 14,
    marginBottom: 8,
    gap: 12,
  },
  checkbox: {
    fontSize: 23,
    color: "#B36B4D",
  },
  shoppingName: {
    fontSize: 14,
    fontWeight: "600",
    color: "#49352D",
  },
  purchasedText: {
    textDecorationLine: "line-through",
    color: "#A18D82",
  },
  emptyText: {
    fontSize: 13,
    color: "#A18D82",
    paddingVertical: 12,
  },
  button: {
    backgroundColor: "#B77B61",
    borderRadius: 10,
    paddingVertical: 13,
    alignItems: "center",
    justifyContent: "center",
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
    borderColor: "#E5A49A",
  },
  errorText: {
    color: "#C0392B",
    flex: 1,
  },
  closeText: {
    color: "#B36B4D",
    fontWeight: "700",
  },
  centerInput: {
    textAlign: "center",
  },
  flexOne: {
    flex: 1,
  },
  quantityInput: {
    flex: 1,
    minWidth: 0,
  },
  inputRow: {
    flexDirection: "row",
    gap: 10,
  },
  formContent: {
    flex: 1,
    gap: 10,
  },
  dateCardContent: {
    flex: 1,
  },
  stockInputContainer: {
    width: 100,
  },
  shoppingCheckArea: {
    justifyContent: "center",
    alignSelf: "stretch",
  },
  orderButton: {
    alignSelf: "flex-start",
    backgroundColor: "#FFF3EB",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 7,
    marginTop: 8,
  },
  orderButtonText: {
    color: "#B36B4D",
    fontSize: 13,
    fontWeight: "700",
  },

  compactResultCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#F0E3DC",
    padding: 12,
    marginBottom: 8,
  },

  compactHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },

  compactPurchase: {
    backgroundColor: "#FFF3EB",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    alignItems: "center",
    minWidth: 82,
  },

  compactPurchaseLabel: {
    fontSize: 11,
    color: "#927B70",
  },

  compactPurchaseAmount: {
    fontSize: 17,
    fontWeight: "800",
    color: "#B36B4D",
  },

  compactDetails: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: "#F0E3DC",
    marginTop: 10,
    paddingTop: 10,
    gap: 4,
  },

  compactDetailItem: {
    flex: 1,
    alignItems: "center",
  },

  compactValue: {
    fontSize: 14,
    fontWeight: "700",
    color: "#49352D",
    marginTop: 3,
  },
});

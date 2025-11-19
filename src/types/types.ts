export type ParticipantId = "me" | string;

export interface Friend {
    id: string;
    name: string;
}

export interface SplitExpense {
    id: string;
    description: string;
    amount: number;
    date: string;          // "YYYY-MM-DD"
    payer: ParticipantId;  // "me" or friend.id
    participants: ParticipantId[];
    isShared: boolean;     // true => split equally, false => personal
    settled: boolean;      // true => already settled, ignored in balances
}

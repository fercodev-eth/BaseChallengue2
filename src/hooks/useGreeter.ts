import { useReadContract, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { GREETER_ABI, GREETER_CONTRACT_ADDRESS } from "../contracts/Greeter";
import { baseSepolia } from "wagmi/chains";

export const useGreeter = () => {
    const { data: greeting, refetch: refetchGreeting, error:readError } = useReadContract({
        abi: GREETER_ABI,
        address: GREETER_CONTRACT_ADDRESS,
        functionName: "greet",
        chainId: baseSepolia.id,
    });

    const {
        writeContract,
        data: hash,
        isPending: isWritePending,
        error: writeError,
    } = useWriteContract()

    const { isLoading: isConfirming,
        isSuccess: isConfirmed,
        error: confirmError,
     } = useWaitForTransactionReceipt({
        hash,
        chainId: baseSepolia.id,
    })
    
    const setGreeting = (greeting: string) => {
        writeContract({
            abi: GREETER_ABI,
            address: GREETER_CONTRACT_ADDRESS,
            functionName: "setGreeting",
            args: [greeting],
            chainId: baseSepolia.id,
        })
    }

    return {
        greeting,
        refetchGreeting,
        readError,
        setGreeting,
        isWritePending,
        writeError,
        isConfirming,
        isConfirmed,
        confirmError,
        transactionHash: hash,
    }
}
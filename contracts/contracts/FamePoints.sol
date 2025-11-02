// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {FHE, euint32, externalEuint32, euint8, ebool} from "@fhevm/solidity/lib/FHE.sol";
import {SepoliaConfig} from "@fhevm/solidity/config/ZamaConfig.sol";

/// @title FamePoints - Encrypted Reputation System
/// @notice A privacy-preserving on-chain reputation system using FHEVM
/// @dev All user data (likes, tasks, interactions) is encrypted and stored on-chain
contract FamePoints is SepoliaConfig {
    // Encrypted user reputation data
    struct UserReputation {
        euint32 encryptedLikes;      // Encrypted like count
        euint32 encryptedTasks;     // Encrypted task completion score
        euint32 encryptedInteractions; // Encrypted interaction count
        euint32 encryptedReputation;  // Encrypted total reputation score
        uint8 reputationLevel;     // Public reputation level (S/A/B/C/D)
    }

    // Mapping from user address to reputation data
    mapping(address => UserReputation) public userReputations;

    // Reputation level thresholds (public, based on encrypted comparison)
    // These are used to determine reputation levels without revealing actual scores
    uint32 public constant LEVEL_S_THRESHOLD = 1000;
    uint32 public constant LEVEL_A_THRESHOLD = 700;
    uint32 public constant LEVEL_B_THRESHOLD = 400;
    uint32 public constant LEVEL_C_THRESHOLD = 100;

    // Weight factors for reputation calculation (public)
    uint32 public constant WEIGHT_LIKES = 3;
    uint32 public constant WEIGHT_TASKS = 5;
    uint32 public constant WEIGHT_INTERACTIONS = 2;

    /// @notice Get user's encrypted reputation data
    /// @param user Address of the user
    /// @return encryptedLikes Encrypted like count
    /// @return encryptedTasks Encrypted task completion score
    /// @return encryptedInteractions Encrypted interaction count
    /// @return encryptedReputation Encrypted total reputation score
    /// @return reputationLevel Public reputation level (0=S, 1=A, 2=B, 3=C, 4=D)
    function getUserReputation(address user) 
        external 
        view 
        returns (
            euint32 encryptedLikes,
            euint32 encryptedTasks,
            euint32 encryptedInteractions,
            euint32 encryptedReputation,
            uint8 reputationLevel
        ) 
    {
        UserReputation memory rep = userReputations[user];
        return (
            rep.encryptedLikes,
            rep.encryptedTasks,
            rep.encryptedInteractions,
            rep.encryptedReputation,
            rep.reputationLevel
        );
    }

    /// @notice Get user's public reputation level
    /// @param user Address of the user
    /// @return reputationLevel Public reputation level (0=S, 1=A, 2=B, 3=C, 4=D)
    function getReputationLevel(address user) external view returns (uint8) {
        return userReputations[user].reputationLevel;
    }

    /// @notice Upload encrypted points (likes, tasks, interactions)
    /// @param encryptedLikes Encrypted like count
    /// @param likesProof Proof for encrypted likes
    /// @param encryptedTasks Encrypted task completion score
    /// @param tasksProof Proof for encrypted tasks
    /// @param encryptedInteractions Encrypted interaction count
    /// @param interactionsProof Proof for encrypted interactions
    function uploadPoints(
        externalEuint32 encryptedLikes,
        bytes calldata likesProof,
        externalEuint32 encryptedTasks,
        bytes calldata tasksProof,
        externalEuint32 encryptedInteractions,
        bytes calldata interactionsProof
    ) external {
        // Convert external encrypted values to internal euint32
        euint32 likes = FHE.fromExternal(encryptedLikes, likesProof);
        euint32 tasks = FHE.fromExternal(encryptedTasks, tasksProof);
        euint32 interactions = FHE.fromExternal(encryptedInteractions, interactionsProof);

        // Get current user reputation
        UserReputation storage rep = userReputations[msg.sender];

        // Overwrite encrypted values with the latest inputs (no accumulation)
        rep.encryptedLikes = likes;
        rep.encryptedTasks = tasks;
        rep.encryptedInteractions = interactions;

        // Calculate encrypted reputation: w1*likes + w2*tasks + w3*interactions
        euint32 weightedLikes = FHE.mul(rep.encryptedLikes, WEIGHT_LIKES);
        euint32 weightedTasks = FHE.mul(rep.encryptedTasks, WEIGHT_TASKS);
        euint32 weightedInteractions = FHE.mul(rep.encryptedInteractions, WEIGHT_INTERACTIONS);

        euint32 reputation = FHE.add(weightedLikes, weightedTasks);
        rep.encryptedReputation = FHE.add(reputation, weightedInteractions);

        // Calculate reputation level using encrypted comparison
        // The level is calculated automatically using FHE comparison operations
        euint8 encryptedLevel = _calculateReputationLevel(rep.encryptedReputation);
        
        // Allow the encrypted level to be decrypted
        FHE.allowThis(encryptedLevel);
        FHE.allow(encryptedLevel, msg.sender);
        FHE.makePubliclyDecryptable(encryptedLevel);
        
        // Note: After decryption, anyone can call updateReputationLevelFromDecryption to update the level

        // Allow contract and user to access encrypted values
        FHE.allowThis(rep.encryptedLikes);
        FHE.allow(rep.encryptedLikes, msg.sender);
        FHE.allowThis(rep.encryptedTasks);
        FHE.allow(rep.encryptedTasks, msg.sender);
        FHE.allowThis(rep.encryptedInteractions);
        FHE.allow(rep.encryptedInteractions, msg.sender);
        FHE.allowThis(rep.encryptedReputation);
        FHE.allow(rep.encryptedReputation, msg.sender);
    }

    /// @notice Update reputation level (should be called after decryption)
    /// @dev This function allows updating the public reputation level
    /// In a production system, this could be called by a relayer after computing the level
    /// @param level The reputation level (0=S, 1=A, 2=B, 3=C, 4=D)
    function updateReputationLevel(uint8 level) external {
        require(level <= 4, "Invalid reputation level");
        userReputations[msg.sender].reputationLevel = level;
    }

    /// @notice Get encrypted reputation score for a user
    /// @param user Address of the user
    /// @return The encrypted reputation score
    function getEncryptedReputation(address user) external view returns (euint32) {
        return userReputations[user].encryptedReputation;
    }

    /// @notice Get encrypted likes for a user
    /// @param user Address of the user
    /// @return The encrypted like count
    function getEncryptedLikes(address user) external view returns (euint32) {
        return userReputations[user].encryptedLikes;
    }

    /// @notice Get encrypted tasks for a user
    /// @param user Address of the user
    /// @return The encrypted task completion score
    function getEncryptedTasks(address user) external view returns (euint32) {
        return userReputations[user].encryptedTasks;
    }

    /// @notice Get encrypted interactions for a user
    /// @param user Address of the user
    /// @return The encrypted interaction count
    function getEncryptedInteractions(address user) external view returns (euint32) {
        return userReputations[user].encryptedInteractions;
    }

    /// @notice Calculate reputation level based on encrypted reputation score
    /// @dev Uses FHE comparison operations to determine level without revealing the score
    /// @param encryptedReputation The encrypted reputation score
    /// @return encryptedLevel The encrypted level (0=S, 1=A, 2=B, 3=C, 4=D)
    function _calculateReputationLevel(euint32 encryptedReputation) internal returns (euint8) {
        // Create encrypted level values
        euint8 levelS = FHE.asEuint8(0);  // Level S = 0
        euint8 levelA = FHE.asEuint8(1);  // Level A = 1
        euint8 levelB = FHE.asEuint8(2);  // Level B = 2
        euint8 levelC = FHE.asEuint8(3);  // Level C = 3
        euint8 levelD = FHE.asEuint8(4);  // Level D = 4

        // Compare with thresholds (from highest to lowest)
        // If reputation >= 1000, level = 0 (S)
        // Else if reputation >= 700, level = 1 (A)
        // Else if reputation >= 400, level = 2 (B)
        // Else if reputation >= 100, level = 3 (C)
        // Else level = 4 (D)

        ebool geS = FHE.ge(encryptedReputation, LEVEL_S_THRESHOLD);
        ebool geA = FHE.ge(encryptedReputation, LEVEL_A_THRESHOLD);
        ebool geB = FHE.ge(encryptedReputation, LEVEL_B_THRESHOLD);
        ebool geC = FHE.ge(encryptedReputation, LEVEL_C_THRESHOLD);

        // Nested select: if geS then S, else if geA then A, else if geB then B, else if geC then C, else D
        euint8 levelIfGeA = FHE.select(geA, levelA, levelB);
        euint8 levelIfGeB = FHE.select(geB, levelIfGeA, levelC);
        euint8 levelIfGeC = FHE.select(geC, levelIfGeB, levelD);
        euint8 level = FHE.select(geS, levelS, levelIfGeC);

        return level;
    }

    /// @notice Get encrypted reputation level for a user
    /// @dev This function calculates and returns the encrypted level based on the user's reputation
    /// The level can be decrypted and then updated via updateReputationLevelFromDecryption
    /// @param user Address of the user
    /// @return The encrypted reputation level (0=S, 1=A, 2=B, 3=C, 4=D)
    function getEncryptedReputationLevel(address user) external returns (euint8) {
        UserReputation storage rep = userReputations[user];
        euint8 encryptedLevel = _calculateReputationLevel(rep.encryptedReputation);
        
        // Allow the encrypted level to be decrypted
        FHE.allowThis(encryptedLevel);
        FHE.allow(encryptedLevel, user);
        FHE.makePubliclyDecryptable(encryptedLevel);
        
        return encryptedLevel;
    }

    /// @notice Update reputation level from decrypted value
    /// @dev This function should be called after the level is decrypted
    /// @param user The user address
    /// @param decryptedLevel The decrypted level value
    function updateReputationLevelFromDecryption(address user, uint8 decryptedLevel) external {
        require(decryptedLevel <= 4, "Invalid reputation level");
        userReputations[user].reputationLevel = decryptedLevel;
    }
}


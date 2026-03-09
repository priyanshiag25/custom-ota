import React from 'react';
import {Modal, View, Text, TouchableOpacity, StyleSheet} from 'react-native';

type UpdateModalProps = {
  visible: boolean;
  loading: boolean;
  progress: number; // 0 to 100
  onRestart: () => void;
};

const UpdateModal = ({
  visible,
  loading,
  progress,
  onRestart,
}: UpdateModalProps) => {
  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.modal}>
          <Text style={styles.title}>
            {loading ? 'Downloading Update...' : 'Update Ready'}
          </Text>

          {loading ? (
            <>
              <Text style={styles.message}>Please do not close the app.</Text>
              <View style={styles.progressBarContainer}>
                <View
                  style={[
                    styles.progressBar,
                    {width: `${Math.max(progress, 2)}%`},
                  ]}
                />
              </View>
              <Text style={styles.percentage}>{progress}%</Text>
            </>
          ) : (
            <>
              <Text style={styles.message}>
                A new version of the app has been downloaded. Restart now to
                apply the update.
              </Text>
              <TouchableOpacity style={styles.button} onPress={onRestart}>
                <Text style={styles.buttonText}>Restart Now</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </View>
    </Modal>
  );
};

export default UpdateModal;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: '#00000088',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modal: {
    backgroundColor: 'white',
    padding: 24,
    borderRadius: 12,
    width: '85%',
    alignItems: 'center',
    elevation: 10,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 16,
    textAlign: 'center',
    color: 'black',
  },
  message: {
    fontSize: 15,
    textAlign: 'center',
    color: 'black',
    marginBottom: 24,
  },
  progressBarContainer: {
    width: '100%',
    height: 10,
    backgroundColor: '#eee',
    borderRadius: 5,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#007BFF',
  },
  percentage: {
    fontSize: 14,
    color: 'black',
    marginBottom: 12,
  },
  button: {
    backgroundColor: '#007BFF',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignSelf: 'center',
    minWidth: 120,
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 16,
    textAlign: 'center',
  },
});
